import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OPEN_APPOINTMENTS } from '../appointments/appointment-status.js';
import type { AuthUser } from '../auth/auth.types.js';
import { nextCode } from '../common/codes.js';
import { addDays, startOfDay } from '../common/dates.js';
import { pageArgs, type Page } from '../common/pagination.js';
import { ADVISOR_ROLES, assertStaff, MECHANIC_ROLES } from '../common/staff.js';
import type { Env } from '../config/env.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { normalizeRegistration } from '../vehicles/registration.js';
import type { JobCardQueryDto } from './dto/job-card-query.dto.js';
import type {
  AccessoriesDto,
  CheckInDto,
  ComplaintsDto,
  InspectionDto,
  InspectionItemDto,
  JobCardStatusDto,
  MechanicsDto,
  UpdateJobCardDto,
} from './dto/job-card.dto.js';
import { jobCardDetailSelect, jobCardListSelect } from './job-card.select.js';
import { allowedTransitions, CLOSED_STATUSES, isClosed } from './job-card-status.js';

/** The board shows work in progress, which stays small; this only guards against runaway data. */
const BOARD_LIMIT = 200;

const notFound = () => new NotFoundException('Job card not found');

type ListRow = Prisma.JobCardGetPayload<{ select: typeof jobCardListSelect }>;

const toListItem = ({ assignments, ...row }: ListRow) => ({
  ...row,
  mechanics: assignments.map((assignment) => assignment.mechanic),
});

const checked = (items: InspectionItemDto[]) => {
  const rows = items.filter((item) => item.result || item.remarks);
  const keys = new Set(rows.map((item) => `${item.category}|${item.itemName}`));
  if (keys.size !== rows.length) {
    throw new BadRequestException('Each inspection item can appear only once');
  }
  return rows.map(({ category, itemName, result, remarks }) => ({
    category,
    itemName,
    result: result ?? null,
    remarks: remarks ?? null,
  }));
};

@Injectable()
export class JobCardsService {
  private readonly timeZone: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<Env, true>,
  ) {
    this.timeZone = config.get('WORKSHOP_TIMEZONE', { infer: true });
  }

  async list(workshopId: string, query: JobCardQueryDto): Promise<Page<unknown>> {
    const where = this.where(workshopId, query);
    const { sortBy, sortOrder } = query;
    const order: Prisma.JobCardOrderByWithRelationInput =
      sortBy === 'customer'
        ? { customer: { name: sortOrder } }
        : sortBy === 'expectedDeliveryAt'
          ? { expectedDeliveryAt: { sort: sortOrder, nulls: 'last' } }
          : { [sortBy]: sortOrder };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.jobCard.findMany({
        where,
        orderBy: [order, { id: 'asc' }],
        select: jobCardListSelect,
        ...pageArgs(query),
      }),
      this.prisma.jobCard.count({ where }),
    ]);
    return { items: rows.map(toListItem), total, page: query.page, pageSize: query.pageSize };
  }

  /** Every unfinished job, for the status board. */
  async board(workshopId: string, query: JobCardQueryDto) {
    const rows = await this.prisma.jobCard.findMany({
      where: {
        AND: [this.where(workshopId, query), { status: { notIn: CLOSED_STATUSES } }],
      },
      orderBy: [{ expectedDeliveryAt: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }],
      select: jobCardListSelect,
      take: BOARD_LIMIT,
    });
    return { items: rows.map(toListItem) };
  }

  async findOne(workshopId: string, id: string) {
    const jobCard = await this.prisma.jobCard.findFirst({
      where: { id, workshopId },
      select: jobCardDetailSelect,
    });
    if (!jobCard) throw notFound();

    const heldFrom = jobCard.statusHistory.findLast((entry) => entry.newStatus === 'ON_HOLD');
    const { assignments, ...rest } = jobCard;
    return {
      ...rest,
      isClosed: isClosed(jobCard.status),
      allowedTransitions: allowedTransitions(jobCard.status, heldFrom?.previousStatus),
      mechanics: assignments.filter((a) => !a.removedAt).map((a) => a.mechanic),
      assignmentHistory: assignments,
    };
  }

  /** Vehicle check-in: creates the job card and everything recorded at the counter, atomically. */
  async checkIn(user: AuthUser, dto: CheckInDto) {
    const { workshopId } = user;
    const inspections = checked(dto.inspections);

    const id = await this.prisma.$transaction(async (tx) => {
      // Locking the vehicle makes the "one open job per vehicle" check safe under concurrency.
      await tx.$queryRaw`SELECT id FROM vehicles WHERE id = ${dto.vehicleId}::uuid FOR UPDATE`;
      const vehicle = await tx.vehicle.findFirst({
        where: { id: dto.vehicleId, workshopId, customerId: dto.customerId },
        select: { isActive: true, odometerReading: true, customer: { select: { isActive: true } } },
      });
      if (!vehicle) throw new BadRequestException("Select one of this customer's vehicles");
      if (!vehicle.isActive || !vehicle.customer.isActive) {
        throw new BadRequestException('Reactivate the customer and vehicle before check-in');
      }

      const openJob = await tx.jobCard.findFirst({
        where: { vehicleId: dto.vehicleId, status: { notIn: CLOSED_STATUSES } },
        select: { id: true, jobCardNumber: true },
      });
      if (openJob) {
        throw new ConflictException({
          message: `This vehicle already has an open job card (${openJob.jobCardNumber}).`,
          data: { existingJobCard: openJob },
        });
      }

      const previous = vehicle.odometerReading;
      if (previous !== null && dto.odometerReading < previous && !dto.confirmLowerOdometer) {
        throw new ConflictException({
          message: 'The odometer reading is lower than the last recorded reading.',
          data: { previousOdometer: previous },
        });
      }

      if (dto.appointmentId) {
        const { count } = await tx.appointment.updateMany({
          where: {
            id: dto.appointmentId,
            workshopId,
            customerId: dto.customerId,
            status: { in: OPEN_APPOINTMENTS },
          },
          // The vehicle may have been unknown, or different, when the booking was made.
          data: { status: 'CHECKED_IN', vehicleId: dto.vehicleId },
        });
        if (count === 0) {
          throw new ConflictException('This appointment can no longer be checked in');
        }
      }

      if (dto.assignedAdvisorId) {
        await assertStaff(tx, workshopId, [dto.assignedAdvisorId], ADVISOR_ROLES, 'service advisor');
      }
      await assertStaff(tx, workshopId, dto.mechanicIds, MECHANIC_ROLES, 'mechanic');

      const jobCardNumber = await nextCode(tx, workshopId, 'jobCard', 'JC', 6);
      const jobCard = await tx.jobCard.create({
        data: {
          workshopId,
          jobCardNumber,
          appointmentId: dto.appointmentId ?? null,
          customerId: dto.customerId,
          vehicleId: dto.vehicleId,
          odometerReading: dto.odometerReading,
          fuelLevel: dto.fuelLevel ?? null,
          vehicleCondition: dto.vehicleCondition ?? null,
          inspectionNotes: dto.inspectionNotes ?? null,
          expectedDeliveryAt: dto.expectedDeliveryAt ? new Date(dto.expectedDeliveryAt) : null,
          assignedAdvisorId: dto.assignedAdvisorId ?? null,
          internalNotes: dto.internalNotes ?? null,
          customerNotes: dto.customerNotes ?? null,
          complaints: {
            create: dto.complaints.map(({ description, notes }, position) => ({
              description,
              notes: notes ?? null,
              position,
            })),
          },
          inspections: { create: inspections },
          accessories: {
            create: dto.accessories.map(({ accessoryName, notes }) => ({
              accessoryName,
              notes: notes ?? null,
            })),
          },
          statusHistory: { create: { newStatus: 'OPEN', changedById: user.id } },
          assignments: {
            create: dto.mechanicIds.map((mechanicId) => ({ mechanicId, assignedById: user.id })),
          },
        },
        select: { id: true },
      });

      // A lower value only reaches this point after explicit confirmation.
      await tx.vehicle.update({
        where: { id: dto.vehicleId },
        data: { odometerReading: dto.odometerReading },
      });
      return jobCard.id;
    });

    return this.findOne(workshopId, id);
  }

  async update(workshopId: string, id: string, dto: UpdateJobCardDto) {
    const { expectedDeliveryAt, ...rest } = dto;
    await this.editing(workshopId, id, async (tx) => {
      if (dto.assignedAdvisorId) {
        await assertStaff(tx, workshopId, [dto.assignedAdvisorId], ADVISOR_ROLES, 'service advisor');
      }
      await tx.jobCard.update({
        where: { id },
        data: {
          ...rest,
          ...(expectedDeliveryAt !== undefined && {
            expectedDeliveryAt: expectedDeliveryAt ? new Date(expectedDeliveryAt) : null,
          }),
        },
      });
    });
    return this.findOne(workshopId, id);
  }

  /** Keeps existing complaints (and when they were raised), adds new ones, drops the rest. */
  async setComplaints(workshopId: string, id: string, { items }: ComplaintsDto) {
    await this.editing(workshopId, id, async (tx) => {
      const keep = items.flatMap((item) => (item.id ? [item.id] : []));
      await tx.jobCardComplaint.deleteMany({ where: { jobCardId: id, id: { notIn: keep } } });
      for (const [position, { id: complaintId, description, notes }] of items.entries()) {
        const data = { description, notes: notes ?? null, position };
        if (complaintId) {
          await tx.jobCardComplaint.updateMany({ where: { id: complaintId, jobCardId: id }, data });
        } else {
          await tx.jobCardComplaint.create({ data: { ...data, jobCardId: id } });
        }
      }
    });
    return this.findOne(workshopId, id);
  }

  async setInspection(workshopId: string, id: string, dto: InspectionDto) {
    const rows = checked(dto.items);
    await this.editing(workshopId, id, async (tx) => {
      await tx.jobCardInspection.deleteMany({
        where: {
          jobCardId: id,
          NOT: { OR: rows.map(({ category, itemName }) => ({ category, itemName })) },
        },
      });
      for (const row of rows) {
        await tx.jobCardInspection.upsert({
          where: {
            jobCardId_category_itemName: {
              jobCardId: id,
              category: row.category,
              itemName: row.itemName,
            },
          },
          create: { ...row, jobCardId: id },
          update: { result: row.result, remarks: row.remarks },
        });
      }
      if (dto.inspectionNotes !== undefined) {
        await tx.jobCard.update({
          where: { id },
          data: { inspectionNotes: dto.inspectionNotes },
        });
      }
    });
    return this.findOne(workshopId, id);
  }

  async setAccessories(workshopId: string, id: string, { items }: AccessoriesDto) {
    await this.editing(workshopId, id, async (tx) => {
      await tx.jobCardAccessory.deleteMany({ where: { jobCardId: id } });
      await tx.jobCardAccessory.createMany({
        data: items.map(({ accessoryName, notes }) => ({
          jobCardId: id,
          accessoryName,
          notes: notes ?? null,
        })),
      });
    });
    return this.findOne(workshopId, id);
  }

  async setMechanics(user: AuthUser, id: string, { mechanicIds }: MechanicsDto) {
    await this.editing(user.workshopId, id, async (tx) => {
      const current = await tx.jobCardMechanicAssignment.findMany({
        where: { jobCardId: id, removedAt: null },
        select: { id: true, mechanicId: true },
      });
      const assigned = new Set(current.map((a) => a.mechanicId));
      const added = mechanicIds.filter((mechanicId) => !assigned.has(mechanicId));
      const removed = current.filter((a) => !mechanicIds.includes(a.mechanicId));
      await assertStaff(tx, user.workshopId, added, MECHANIC_ROLES, 'mechanic');

      await tx.jobCardMechanicAssignment.updateMany({
        where: { id: { in: removed.map((a) => a.id) } },
        data: { removedAt: new Date() },
      });
      await tx.jobCardMechanicAssignment.createMany({
        data: added.map((mechanicId) => ({ jobCardId: id, mechanicId, assignedById: user.id })),
      });
    });
    return this.findOne(user.workshopId, id);
  }

  async setStatus(user: AuthUser, id: string, { status, remarks }: JobCardStatusDto) {
    const { workshopId } = user;
    await this.editing(workshopId, id, async (tx, jobCard) => {
      const hold = await tx.jobCardStatusHistory.findFirst({
        where: { jobCardId: id, newStatus: 'ON_HOLD' },
        orderBy: { createdAt: 'desc' },
        select: { previousStatus: true },
      });
      if (!allowedTransitions(jobCard.status, hold?.previousStatus).includes(status)) {
        throw new ConflictException(`A job that is ${jobCard.status} cannot move to ${status}`);
      }

      await tx.jobCard.update({
        where: { id },
        data: { status, ...(status === 'COMPLETED' && { completedAt: new Date() }) },
      });
      await tx.jobCardStatusHistory.create({
        data: {
          jobCardId: id,
          previousStatus: jobCard.status,
          newStatus: status,
          changedById: user.id,
          remarks: remarks ?? null,
        },
      });

      // The booking that led to this job ends the same way the job does.
      if (jobCard.appointmentId && isClosed(status)) {
        await tx.appointment.updateMany({
          where: { id: jobCard.appointmentId, status: 'CHECKED_IN' },
          data: { status: status === 'COMPLETED' ? 'COMPLETED' : 'CANCELLED' },
        });
      }
    });
    return this.findOne(workshopId, id);
  }

  /** Runs a change in a transaction holding the job card's row lock. Closed jobs are read only. */
  private async editing(
    workshopId: string,
    id: string,
    change: (
      tx: Prisma.TransactionClient,
      jobCard: Prisma.JobCardGetPayload<{ select: { status: true; appointmentId: true } }>,
    ) => Promise<void>,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM job_cards WHERE id = ${id}::uuid FOR UPDATE`;
      const jobCard = await tx.jobCard.findFirst({
        where: { id, workshopId },
        select: { status: true, appointmentId: true },
      });
      if (!jobCard) throw notFound();
      if (isClosed(jobCard.status)) {
        throw new ConflictException('This job card is closed and can no longer be changed');
      }
      await change(tx, jobCard);
    });
  }

  private where(workshopId: string, query: JobCardQueryDto): Prisma.JobCardWhereInput {
    const { search, status, mechanicId, from, to } = query;
    const contains = { contains: search, mode: 'insensitive' as const };
    const plate = search ? normalizeRegistration(search) : '';
    return {
      workshopId,
      ...(status && { status }),
      ...(mechanicId && { assignments: { some: { mechanicId, removedAt: null } } }),
      ...((from || to) && {
        createdAt: {
          ...(from && { gte: startOfDay(from, this.timeZone) }),
          ...(to && { lt: startOfDay(addDays(to, 1), this.timeZone) }),
        },
      }),
      ...(search && {
        OR: [
          { jobCardNumber: contains },
          { customer: { name: contains } },
          ...(plate ? [{ vehicle: { normalizedRegistrationNumber: { contains: plate } } }] : []),
        ],
      }),
    };
  }
}
