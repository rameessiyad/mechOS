import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { activeFilter } from '../common/dto/page-query.dto.js';
import { nextCode } from '../common/codes.js';
import { pageArgs, type Page } from '../common/pagination.js';
import { stripPhoneFormatting } from '../common/validation/transforms.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CustomerQueryDto } from './dto/customer-query.dto.js';
import type { CustomerDto } from './dto/customer.dto.js';

const listSelect = {
  id: true,
  customerCode: true,
  name: true,
  phone: true,
  email: true,
  city: true,
  customerType: true,
  isActive: true,
  createdAt: true,
  _count: { select: { vehicles: true } },
} satisfies Prisma.CustomerSelect;

const detailSelect = {
  ...listSelect,
  alternatePhone: true,
  address: true,
  state: true,
  pincode: true,
  gstNumber: true,
  notes: true,
  updatedAt: true,
} satisfies Prisma.CustomerSelect;

const flatten = <T extends { _count: { vehicles: number } }>({ _count, ...row }: T) => ({
  ...row,
  vehicleCount: _count.vehicles,
});

const notFound = () => new NotFoundException('Customer not found');

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(workshopId: string, query: CustomerQueryDto): Promise<Page<unknown>> {
    const where: Prisma.CustomerWhereInput = {
      workshopId,
      ...activeFilter(query.status),
      ...this.searchFilter(query.search),
    };
    const { sortBy, sortOrder } = query;
    const order: Prisma.CustomerOrderByWithRelationInput =
      sortBy === 'vehicles'
        ? { vehicles: { _count: sortOrder } }
        : sortBy === 'city'
          ? { city: { sort: sortOrder, nulls: 'last' } }
          : { [sortBy]: sortOrder };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.customer.findMany({
        where,
        // The id tiebreaker keeps pages stable when sort values repeat.
        orderBy: [order, { id: 'asc' }],
        select: listSelect,
        ...pageArgs(query),
      }),
      this.prisma.customer.count({ where }),
    ]);

    return { items: rows.map(flatten), total, page: query.page, pageSize: query.pageSize };
  }

  async findOne(workshopId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, workshopId },
      select: detailSelect,
    });
    if (!customer) throw notFound();
    return flatten(customer);
  }

  async create(workshopId: string, { allowDuplicate, ...data }: CustomerDto) {
    if (!allowDuplicate) await this.assertNoDuplicate(workshopId, data);

    const id = await this.prisma.$transaction(async (tx) => {
      const customerCode = await nextCode(tx, workshopId, 'customer', 'CUS', 5);
      const customer = await tx.customer.create({
        data: {
          ...data,
          workshopId,
          customerCode,
        },
        select: { id: true },
      });
      return customer.id;
    });
    return this.findOne(workshopId, id);
  }

  async update(workshopId: string, id: string, { allowDuplicate, ...data }: CustomerDto) {
    const current = await this.findOne(workshopId, id);
    const email = data.email ?? null;
    // Only warn when a contact detail is actually changing.
    const contactChanged = data.phone !== current.phone || email !== current.email;
    if (!allowDuplicate && contactChanged) {
      await this.assertNoDuplicate(
        workshopId,
        {
          phone: data.phone !== current.phone ? data.phone : undefined,
          email: email !== current.email ? email : undefined,
        },
        id,
      );
    }

    // This is a full replacement, so an omitted optional field is cleared.
    await this.prisma.customer.update({
      where: { id, workshopId },
      data: {
        ...data,
        alternatePhone: data.alternatePhone ?? null,
        email,
        address: data.address ?? null,
        city: data.city ?? null,
        state: data.state ?? null,
        pincode: data.pincode ?? null,
        gstNumber: data.gstNumber ?? null,
        notes: data.notes ?? null,
      },
    });
    return this.findOne(workshopId, id);
  }

  async setStatus(workshopId: string, id: string, isActive: boolean) {
    const { count } = await this.prisma.customer.updateMany({
      where: { id, workshopId },
      data: { isActive },
    });
    if (count === 0) throw notFound();
    return this.findOne(workshopId, id);
  }

  async remove(workshopId: string, id: string): Promise<void> {
    const blocked = new ConflictException(
      'This customer has records linked to them and cannot be deleted. Deactivate them instead.',
    );
    const customer = await this.findOne(workshopId, id);
    if (customer.vehicleCount > 0) throw blocked;
    try {
      await this.prisma.customer.delete({ where: { id, workshopId } });
    } catch (error) {
      // Foreign keys (Restrict) also cover vehicles added meanwhile and future modules.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw blocked;
      }
      throw error;
    }
  }

  /** Built from existing records. Job cards and invoices will add their entries here. */
  async activity(workshopId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, workshopId },
      select: {
        createdAt: true,
        updatedAt: true,
        vehicles: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          select: { id: true, registrationNumber: true, createdAt: true },
        },
        appointments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          select: { id: true, appointmentNumber: true, createdAt: true },
        },
        jobCards: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          select: { id: true, jobCardNumber: true, createdAt: true },
        },
      },
    });
    if (!customer) throw notFound();

    const items = [
      ...customer.vehicles.map((vehicle) => ({
        id: `vehicle-${vehicle.id}`,
        title: 'Vehicle registered',
        detail: vehicle.registrationNumber,
        occurredAt: vehicle.createdAt,
      })),
      ...customer.appointments.map((appointment) => ({
        id: `appointment-${appointment.id}`,
        title: 'Appointment booked',
        detail: appointment.appointmentNumber,
        occurredAt: appointment.createdAt,
      })),
      ...customer.jobCards.map((jobCard) => ({
        id: `job-card-${jobCard.id}`,
        title: 'Job card opened',
        detail: jobCard.jobCardNumber,
        occurredAt: jobCard.createdAt,
      })),
      { id: 'created', title: 'Customer added', detail: null, occurredAt: customer.createdAt },
    ];
    if (customer.updatedAt.getTime() - customer.createdAt.getTime() > 1_000) {
      items.push({
        id: 'updated',
        title: 'Customer details updated',
        detail: null,
        occurredAt: customer.updatedAt,
      });
    }
    items.sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
    return { items };
  }

  private searchFilter(search: string | undefined): Prisma.CustomerWhereInput {
    if (!search) return {};
    const contains = { contains: search, mode: 'insensitive' as const };
    const or: Prisma.CustomerWhereInput[] = [
      { name: contains },
      { email: contains },
      { customerCode: contains },
    ];
    const phone = stripPhoneFormatting(search);
    if (/^\+?[0-9]{3,}$/.test(phone)) {
      or.push({ phone: { contains: phone } }, { alternatePhone: { contains: phone } });
    }
    return { OR: or };
  }

  /** A soft check: sharing contact details is allowed once the user confirms it. */
  private async assertNoDuplicate(
    workshopId: string,
    { phone, email }: { phone?: string; email?: string | null },
    excludeId?: string,
  ): Promise<void> {
    const or: Prisma.CustomerWhereInput[] = [];
    if (phone) or.push({ phone }, { alternatePhone: phone });
    if (email) or.push({ email: { equals: email, mode: 'insensitive' } });
    if (or.length === 0) return;

    const matches = await this.prisma.customer.findMany({
      where: { workshopId, OR: or, ...(excludeId && { id: { not: excludeId } }) },
      select: { id: true, customerCode: true, name: true, phone: true, email: true },
      take: 5,
    });
    if (matches.length > 0) {
      throw new ConflictException({
        message: 'A customer with the same phone number or email already exists.',
        data: { duplicates: matches },
      });
    }
  }
}
