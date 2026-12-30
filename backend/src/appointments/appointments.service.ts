import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { nextCode } from '../common/codes.js';
import { addDays, fromDateColumn, localDate, toDateColumn } from '../common/dates.js';
import { pageArgs, type Page } from '../common/pagination.js';
import { ADVISOR_ROLES, assertStaff } from '../common/staff.js';
import type { Env } from '../config/env.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { AppointmentStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { normalizeRegistration } from '../vehicles/registration.js';
import { allowedStatuses, OPEN_APPOINTMENTS } from './appointment-status.js';
import { appointmentSelect, toAppointment } from './appointment.select.js';
import type { AppointmentQueryDto, CalendarQueryDto } from './dto/appointment-query.dto.js';
import type { AppointmentDto } from './dto/appointment.dto.js';

/** A month view shows six weeks. */
const MAX_CALENDAR_DAYS = 42;

const notFound = () => new NotFoundException('Appointment not found');

@Injectable()
export class AppointmentsService {
  private readonly timeZone: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<Env, true>,
  ) {
    this.timeZone = config.get('WORKSHOP_TIMEZONE', { infer: true });
  }

  private today(): string {
    return localDate(new Date(), this.timeZone);
  }

  async list(workshopId: string, query: AppointmentQueryDto): Promise<Page<unknown>> {
    const where: Prisma.AppointmentWhereInput = {
      workshopId,
      ...(query.status && { status: query.status }),
      ...(query.serviceCategory && { serviceCategory: query.serviceCategory }),
      ...this.dateRange(query.from, query.to),
      ...this.searchFilter(query.search),
    };
    const { sortBy, sortOrder } = query;
    const orderBy: Prisma.AppointmentOrderByWithRelationInput[] =
      sortBy === 'date'
        ? [{ appointmentDate: sortOrder }, { appointmentTime: sortOrder }]
        : sortBy === 'customer'
          ? [{ customer: { name: sortOrder } }]
          : [{ [sortBy]: sortOrder }];

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        orderBy: [...orderBy, { id: 'asc' }],
        select: appointmentSelect,
        ...pageArgs(query),
      }),
      this.prisma.appointment.count({ where }),
    ]);
    const today = this.today();
    return {
      items: rows.map((row) => toAppointment(row, today)),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async calendar(workshopId: string, query: CalendarQueryDto) {
    if (query.to < query.from || query.to >= addDays(query.from, MAX_CALENDAR_DAYS)) {
      throw new BadRequestException(`Choose a range of at most ${MAX_CALENDAR_DAYS} days`);
    }
    const rows = await this.prisma.appointment.findMany({
      where: {
        workshopId,
        ...(query.status && { status: query.status }),
        ...(query.serviceCategory && { serviceCategory: query.serviceCategory }),
        ...this.dateRange(query.from, query.to),
      },
      orderBy: [{ appointmentDate: 'asc' }, { appointmentTime: 'asc' }],
      select: appointmentSelect,
      take: 1000,
    });
    const today = this.today();
    return { today, items: rows.map((row) => toAppointment(row, today)) };
  }

  async findOne(workshopId: string, id: string) {
    const row = await this.prisma.appointment.findFirst({
      where: { id, workshopId },
      select: appointmentSelect,
    });
    if (!row) throw notFound();
    return toAppointment(row, this.today());
  }

  async create(workshopId: string, dto: AppointmentDto) {
    if (dto.appointmentDate < this.today()) {
      throw new BadRequestException('The appointment date cannot be in the past');
    }
    await this.assertReferences(workshopId, dto);

    const id = await this.prisma.$transaction(async (tx) => {
      const appointmentNumber = await nextCode(tx, workshopId, 'appointment', 'APT', 6);
      const created = await tx.appointment.create({
        data: { ...this.toData(dto), workshopId, appointmentNumber },
        select: { id: true },
      });
      return created.id;
    });
    return this.findOne(workshopId, id);
  }

  async update(workshopId: string, id: string, dto: AppointmentDto) {
    const current = await this.findOne(workshopId, id);
    if (!OPEN_APPOINTMENTS.includes(current.status)) {
      throw new ConflictException('Only scheduled or confirmed appointments can be changed');
    }
    if (dto.appointmentDate !== current.appointmentDate && dto.appointmentDate < this.today()) {
      throw new BadRequestException('The appointment date cannot be in the past');
    }
    await this.assertReferences(workshopId, dto);

    const { count } = await this.prisma.appointment.updateMany({
      where: { id, workshopId, status: { in: OPEN_APPOINTMENTS } },
      data: this.toData(dto),
    });
    if (count === 0) throw new ConflictException('This appointment has changed. Reload it.');
    return this.findOne(workshopId, id);
  }

  async setStatus(workshopId: string, id: string, status: AppointmentStatus) {
    const current = await this.prisma.appointment.findFirst({
      where: { id, workshopId },
      select: { status: true, appointmentDate: true, jobCard: { select: { status: true } } },
    });
    if (!current) throw notFound();

    const date = fromDateColumn(current.appointmentDate);
    if (!allowedStatuses(current.status, date, this.today()).includes(status)) {
      throw new ConflictException(
        `An appointment that is ${current.status} cannot be changed to ${status}`,
      );
    }
    if (status === 'COMPLETED' && current.jobCard && current.jobCard.status !== 'COMPLETED') {
      throw new ConflictException('Complete the linked job card first');
    }

    // Conditional on the old status, so two people cannot apply conflicting changes.
    const { count } = await this.prisma.appointment.updateMany({
      where: { id, workshopId, status: current.status },
      data: { status },
    });
    if (count === 0) throw new ConflictException('This appointment has changed. Reload it.');
    return this.findOne(workshopId, id);
  }

  private async assertReferences(workshopId: string, dto: AppointmentDto): Promise<void> {
    const customer = await this.prisma.customer.findFirst({
      where: { id: dto.customerId, workshopId },
      select: { isActive: true },
    });
    if (!customer?.isActive) throw new BadRequestException('Select an active customer');

    if (dto.vehicleId) {
      const vehicle = await this.prisma.vehicle.findFirst({
        where: { id: dto.vehicleId, workshopId, customerId: dto.customerId, isActive: true },
        select: { id: true },
      });
      if (!vehicle) {
        throw new BadRequestException("Select one of this customer's active vehicles");
      }
    }
    if (dto.assignedAdvisorId) {
      await assertStaff(
        this.prisma,
        workshopId,
        [dto.assignedAdvisorId],
        ADVISOR_ROLES,
        'service advisor',
      );
    }
  }

  private toData(dto: AppointmentDto) {
    return {
      customerId: dto.customerId,
      vehicleId: dto.vehicleId ?? null,
      appointmentDate: toDateColumn(dto.appointmentDate),
      appointmentTime: dto.appointmentTime,
      serviceCategory: dto.serviceCategory,
      description: dto.description ?? null,
      notes: dto.notes ?? null,
      assignedAdvisorId: dto.assignedAdvisorId ?? null,
    };
  }

  private dateRange(from?: string, to?: string): Prisma.AppointmentWhereInput {
    if (!from && !to) return {};
    return {
      appointmentDate: {
        ...(from && { gte: toDateColumn(from) }),
        ...(to && { lte: toDateColumn(to) }),
      },
    };
  }

  private searchFilter(search: string | undefined): Prisma.AppointmentWhereInput {
    if (!search) return {};
    const contains = { contains: search, mode: 'insensitive' as const };
    const plate = normalizeRegistration(search);
    return {
      OR: [
        { appointmentNumber: contains },
        { customer: { name: contains } },
        ...(plate ? [{ vehicle: { normalizedRegistrationNumber: { contains: plate } } }] : []),
      ],
    };
  }
}
