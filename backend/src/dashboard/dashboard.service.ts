import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DashboardDataSource } from './dashboard-data.source.js';
import type {
  ActivityItem,
  DashboardSummary,
  ListResult,
  RevenueOverview,
  RevenueRange,
} from './dashboard.types.js';
import { buildPeriods, localDate, sumIntoPeriods } from './periods.js';

/** An update within this window of creation is part of the creation itself. */
const SAME_WRITE_MS = 1_000;

@Injectable()
export class DashboardService {
  private readonly timeZone: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly source: DashboardDataSource,
    config: ConfigService<Env, true>,
  ) {
    this.timeZone = config.get('WORKSHOP_TIMEZONE', { infer: true });
  }

  async summary(workshopId: string): Promise<DashboardSummary> {
    const now = new Date();
    const today = localDate(now, this.timeZone);
    const [figures, receipts] = await Promise.all([
      this.source.figures(workshopId, today),
      this.source.receipts(workshopId, today, today, this.timeZone),
    ]);

    return {
      asOf: now.toISOString(),
      today,
      ...figures,
      todaysRevenuePaise: {
        available: receipts.available,
        value: receipts.days.reduce((total, day) => total + day.amountPaise, 0),
      },
    };
  }

  async revenue(workshopId: string, range: RevenueRange): Promise<RevenueOverview> {
    const periods = buildPeriods(range, localDate(new Date(), this.timeZone));
    const { available, days } = await this.source.receipts(
      workshopId,
      periods[0]!.from,
      periods.at(-1)!.to,
      this.timeZone,
    );
    const points = sumIntoPeriods(periods, days);
    return {
      available,
      range,
      totalPaise: points.reduce((total, point) => total + point.amountPaise, 0),
      points,
    };
  }

  upcomingAppointments(workshopId: string, limit: number) {
    return this.source.upcomingAppointments(workshopId, new Date(), limit);
  }

  recentJobCards(workshopId: string, limit: number) {
    return this.source.recentJobCards(workshopId, limit);
  }

  /** Built from the records that exist today; no separate activity table. */
  async activity(workshopId: string, limit: number): Promise<ListResult<ActivityItem>> {
    const workshop = await this.prisma.workshop.findUniqueOrThrow({
      where: { id: workshopId },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        users: {
          orderBy: { createdAt: 'desc' },
          take: limit,
          select: { id: true, name: true, createdAt: true },
        },
        customers: {
          orderBy: { createdAt: 'desc' },
          take: limit,
          select: { id: true, name: true, customerCode: true, createdAt: true },
        },
        vehicles: {
          orderBy: { createdAt: 'desc' },
          take: limit,
          select: { id: true, registrationNumber: true, createdAt: true },
        },
      },
    });

    const items: ActivityItem[] = workshop.users.map((user) => ({
      id: `user-${user.id}`,
      type: 'USER_ADDED',
      title: 'Account created',
      detail: user.name,
      occurredAt: user.createdAt.toISOString(),
    }));
    for (const customer of workshop.customers) {
      items.push({
        id: `customer-${customer.id}`,
        type: 'CUSTOMER_ADDED',
        title: 'Customer added',
        detail: `${customer.name} (${customer.customerCode})`,
        occurredAt: customer.createdAt.toISOString(),
      });
    }
    for (const vehicle of workshop.vehicles) {
      items.push({
        id: `vehicle-${vehicle.id}`,
        type: 'VEHICLE_ADDED',
        title: 'Vehicle registered',
        detail: vehicle.registrationNumber,
        occurredAt: vehicle.createdAt.toISOString(),
      });
    }
    items.push({
      id: `workshop-created-${workshop.id}`,
      type: 'WORKSHOP_CREATED',
      title: 'Workshop set up',
      detail: workshop.name,
      occurredAt: workshop.createdAt.toISOString(),
    });
    if (workshop.updatedAt.getTime() - workshop.createdAt.getTime() > SAME_WRITE_MS) {
      items.push({
        id: `workshop-updated-${workshop.id}`,
        type: 'WORKSHOP_UPDATED',
        title: 'Workshop profile updated',
        detail: workshop.name,
        occurredAt: workshop.updatedAt.toISOString(),
      });
    }

    items.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
    return { available: true, items: items.slice(0, limit) };
  }
}
