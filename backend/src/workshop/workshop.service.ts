import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { WorkshopFieldsDto } from './dto/workshop-fields.dto.js';

const workshopSelect = {
  id: true,
  name: true,
  phone: true,
  email: true,
  address: true,
  city: true,
  state: true,
  pincode: true,
  gstNumber: true,
  updatedAt: true,
} satisfies Prisma.WorkshopSelect;

@Injectable()
export class WorkshopService {
  constructor(private readonly prisma: PrismaService) {}

  findOne(id: string) {
    return this.prisma.workshop.findUniqueOrThrow({ where: { id }, select: workshopSelect });
  }

  update(id: string, dto: WorkshopFieldsDto) {
    return this.prisma.workshop.update({
      where: { id },
      data: { ...dto, gstNumber: dto.gstNumber ?? null },
      select: workshopSelect,
    });
  }
}
