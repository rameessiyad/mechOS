import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface ServiceRecord {
  id: string;
  jobCardNumber: string;
  servicedAt: string;
  odometerReading: number | null;
  summary: string;
  invoiceNumber: string | null;
}

/** Service history is made of completed job cards. Invoicing will fill in `invoiceNumber`. */
@Injectable()
export class ServiceHistorySource {
  constructor(private readonly prisma: PrismaService) {}

  async history(
    workshopId: string,
    vehicleId: string,
  ): Promise<{ available: boolean; items: ServiceRecord[] }> {
    const rows = await this.prisma.jobCard.findMany({
      where: { workshopId, vehicleId, status: 'COMPLETED' },
      orderBy: { completedAt: 'desc' },
      take: 100,
      select: {
        id: true,
        jobCardNumber: true,
        completedAt: true,
        odometerReading: true,
        complaints: { orderBy: { position: 'asc' }, select: { description: true } },
      },
    });
    return {
      available: true,
      items: rows.map((row) => ({
        id: row.id,
        jobCardNumber: row.jobCardNumber,
        servicedAt: row.completedAt!.toISOString(),
        odometerReading: row.odometerReading,
        summary: row.complaints.map((c) => c.description).join('; ') || 'General service',
        invoiceNumber: null,
      })),
    };
  }

  /** Latest service per vehicle, fetched in one go to avoid a query per row. */
  async lastServiceDates(workshopId: string, vehicleIds: string[]): Promise<Map<string, string>> {
    const rows = await this.prisma.jobCard.groupBy({
      by: ['vehicleId'],
      where: { workshopId, vehicleId: { in: vehicleIds }, status: 'COMPLETED' },
      _max: { completedAt: true },
    });
    return new Map(
      rows.flatMap((row) =>
        row._max.completedAt ? [[row.vehicleId, row._max.completedAt.toISOString()] as const] : [],
      ),
    );
  }
}
