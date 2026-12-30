import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { activeFilter } from '../common/dto/page-query.dto.js';
import { pageArgs, type Page } from '../common/pagination.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { VehicleQueryDto } from './dto/vehicle-query.dto.js';
import type { VehicleDto } from './dto/vehicle.dto.js';
import { displayRegistration, normalizeRegistration } from './registration.js';
import { ServiceHistorySource } from './service-history.source.js';

const listSelect = {
  id: true,
  registrationNumber: true,
  category: true,
  brand: true,
  model: true,
  fuelType: true,
  odometerReading: true,
  registrationDate: true,
  isActive: true,
  createdAt: true,
  customer: { select: { id: true, name: true, customerCode: true } },
} satisfies Prisma.VehicleSelect;

const detailSelect = {
  ...listSelect,
  variant: true,
  manufacturingYear: true,
  chassisNumber: true,
  engineNumber: true,
  transmissionType: true,
  color: true,
  notes: true,
  updatedAt: true,
  customer: {
    select: {
      id: true,
      name: true,
      customerCode: true,
      phone: true,
      email: true,
      address: true,
      city: true,
      state: true,
      pincode: true,
      isActive: true,
    },
  },
} satisfies Prisma.VehicleSelect;

/** Sends date-only columns as YYYY-MM-DD so that no time zone can shift them. */
const serialize = <T extends { registrationDate: Date | null }>(vehicle: T) => ({
  ...vehicle,
  registrationDate: vehicle.registrationDate?.toISOString().slice(0, 10) ?? null,
});

const notFound = () => new NotFoundException('Vehicle not found');

@Injectable()
export class VehiclesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly serviceHistory: ServiceHistorySource,
  ) {}

  async list(workshopId: string, query: VehicleQueryDto): Promise<Page<unknown>> {
    const where: Prisma.VehicleWhereInput = {
      workshopId,
      ...activeFilter(query.status),
      ...(query.category && { category: query.category }),
      ...(query.fuelType && { fuelType: query.fuelType }),
      ...(query.customerId && { customerId: query.customerId }),
      ...this.searchFilter(query.search),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.vehicle.findMany({
        where,
        orderBy: [this.orderBy(query), { id: 'asc' }],
        select: listSelect,
        ...pageArgs(query),
      }),
      this.prisma.vehicle.count({ where }),
    ]);

    const lastService = await this.serviceHistory.lastServiceDates(
      workshopId,
      rows.map((row) => row.id),
    );
    return {
      items: rows.map((row) => ({
        ...serialize(row),
        lastServiceDate: lastService.get(row.id) ?? null,
      })),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async findOne(workshopId: string, id: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id, workshopId },
      select: detailSelect,
    });
    if (!vehicle) throw notFound();
    return serialize(vehicle);
  }

  async history(workshopId: string, id: string) {
    await this.findOne(workshopId, id);
    return this.serviceHistory.history(workshopId, id);
  }

  async create(workshopId: string, dto: VehicleDto) {
    await this.assertOwner(workshopId, dto.customerId);
    const data = this.toData(dto);
    const { id } = await this.write(workshopId, data.normalizedRegistrationNumber, () =>
      this.prisma.vehicle.create({ data: { ...data, workshopId }, select: { id: true } }),
    );
    return this.findOne(workshopId, id);
  }

  async update(workshopId: string, id: string, dto: VehicleDto) {
    const current = await this.findOne(workshopId, id);
    if (dto.customerId !== current.customer.id) {
      await this.assertOwner(workshopId, dto.customerId);
    }
    const data = this.toData(dto);
    await this.write(workshopId, data.normalizedRegistrationNumber, () =>
      this.prisma.vehicle.update({ where: { id, workshopId }, data, select: { id: true } }),
    );
    return this.findOne(workshopId, id);
  }

  async setStatus(workshopId: string, id: string, isActive: boolean) {
    const { count } = await this.prisma.vehicle.updateMany({
      where: { id, workshopId },
      data: { isActive },
    });
    if (count === 0) throw notFound();
    return this.findOne(workshopId, id);
  }

  private async assertOwner(workshopId: string, customerId: string): Promise<void> {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, workshopId },
      select: { isActive: true },
    });
    if (!customer) throw new BadRequestException('The selected customer does not exist');
    if (!customer.isActive) {
      throw new BadRequestException('The selected customer is inactive. Reactivate them first.');
    }
  }

  /** Full replacement: an omitted optional field is cleared. */
  private toData(dto: VehicleDto) {
    const year = dto.manufacturingYear ?? null;
    if (year !== null && year > new Date().getFullYear() + 1) {
      throw new BadRequestException('manufacturingYear cannot be in the future');
    }
    return {
      customerId: dto.customerId,
      registrationNumber: displayRegistration(dto.registrationNumber),
      normalizedRegistrationNumber: normalizeRegistration(dto.registrationNumber),
      category: dto.category,
      brand: dto.brand ?? null,
      model: dto.model ?? null,
      variant: dto.variant ?? null,
      manufacturingYear: year,
      fuelType: dto.fuelType ?? null,
      chassisNumber: dto.chassisNumber ?? null,
      engineNumber: dto.engineNumber ?? null,
      transmissionType: dto.transmissionType ?? null,
      odometerReading: dto.odometerReading ?? null,
      color: dto.color ?? null,
      registrationDate: dto.registrationDate ? new Date(dto.registrationDate) : null,
      notes: dto.notes ?? null,
    };
  }

  /** The unique index is what guarantees no duplicates; this turns its error into a clear message. */
  private async write<T>(workshopId: string, normalized: string, operation: () => Promise<T>) {
    try {
      return await operation();
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
        throw error;
      }
      const existing = await this.prisma.vehicle.findFirst({
        where: { workshopId, normalizedRegistrationNumber: normalized },
        select: { id: true, registrationNumber: true },
      });
      throw new ConflictException({
        message: 'A vehicle with this registration number already exists.',
        data: { existingVehicle: existing },
      });
    }
  }

  private orderBy({ sortBy, sortOrder }: VehicleQueryDto): Prisma.VehicleOrderByWithRelationInput {
    const nullsLast = { sort: sortOrder, nulls: 'last' as const };
    switch (sortBy) {
      case 'customer':
        return { customer: { name: sortOrder } };
      case 'registrationNumber':
        return { normalizedRegistrationNumber: sortOrder };
      case 'brand':
      case 'odometerReading':
      case 'registrationDate':
        return { [sortBy]: nullsLast };
      default:
        return { createdAt: sortOrder };
    }
  }

  /** Matches a plate however it is typed, or every word against brand, model or owner. */
  private searchFilter(search: string | undefined): Prisma.VehicleWhereInput {
    if (!search) return {};
    const plate = normalizeRegistration(search);
    const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });
    const words: Prisma.VehicleWhereInput[] = search.split(/\s+/).map((word) => ({
      OR: [
        { brand: contains(word) },
        { model: contains(word) },
        { customer: { name: contains(word) } },
      ],
    }));
    return {
      OR: [
        // Stored upper case, so a case-sensitive match can use the trigram index.
        ...(plate ? [{ normalizedRegistrationNumber: { contains: plate } }] : []),
        { AND: words },
      ],
    };
  }
}
