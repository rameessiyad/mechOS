import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OPEN_APPOINTMENTS } from '../appointments/appointment-status.js';
import { fromDateColumn, localDate, startOfDay, toDateColumn } from '../common/dates.js';
import type { Env } from '../config/env.js';
import { CLOSED_STATUSES } from '../job-cards/job-card-status.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  AppointmentItem,
  DailyReceipts,
  DashboardSummary,
  JobCardItem,
  ListResult,
} from './dashboard.types.js';

export type OperationalFigures = Omit<DashboardSummary, 'asOf' | 'today' | 'todaysRevenuePaise'>;

/**
 * The single place business data enters the dashboard. Money figures stay unavailable until the
 * invoicing and payment modules exist.
 */
@Injectable()
export class DashboardDataSource {
  private readonly timeZone: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<Env, true>,
  ) {
    this.timeZone = config.get('WORKSHOP_TIMEZONE', { infer: true });
  }

  async figures(workshopId: string, today: string): Promise<OperationalFigures> {
    const open = { workshopId, status: { notIn: CLOSED_STATUSES } };
    const monthStart = startOfDay(`${today.slice(0, 7)}-01`, this.timeZone);

    const [appointments, active, vehicles, completed] = await Promise.all([
      this.prisma.appointment.count({
        where: {
          workshopId,
          appointmentDate: toDateColumn(today),
          status: { notIn: ['CANCELLED', 'NO_SHOW'] },
        },
      }),
      this.prisma.jobCard.count({ where: open }),
      this.prisma.jobCard.findMany({ where: open, distinct: ['vehicleId'], select: { id: true } }),
      this.prisma.jobCard.count({
        where: { workshopId, status: 'COMPLETED', completedAt: { gte: monthStart } },
      }),
    ]);

    const real = (value: number) => ({ value, available: true });
    return {
      todaysAppointments: real(appointments),
      activeJobCards: real(active),
      vehiclesUnderService: real(vehicles.length),
      completedJobsThisMonth: real(completed),
      pendingPaymentsPaise: { value: 0, available: false, invoiceCount: 0 },
    };
  }

  /**
   * Received payments only, never estimates or unpaid invoices. The payments module should
   * implement this as a database `SUM ... GROUP BY` on the local calendar date.
   */
  async receipts(
    _workshopId: string,
    _from: string,
    _to: string,
    _timeZone: string,
  ): Promise<{ available: boolean; days: DailyReceipts[] }> {
    return { available: false, days: [] };
  }

  async upcomingAppointments(
    workshopId: string,
    after: Date,
    limit: number,
  ): Promise<ListResult<AppointmentItem>> {
    const rows = await this.prisma.appointment.findMany({
      where: {
        workshopId,
        status: { in: OPEN_APPOINTMENTS },
        appointmentDate: { gte: toDateColumn(localDate(after, this.timeZone)) },
      },
      orderBy: [{ appointmentDate: 'asc' }, { appointmentTime: 'asc' }],
      take: limit,
      select: {
        id: true,
        appointmentNumber: true,
        appointmentDate: true,
        appointmentTime: true,
        serviceCategory: true,
        status: true,
        customer: { select: { name: true } },
        vehicle: { select: { registrationNumber: true } },
      },
    });
    return {
      available: true,
      items: rows.map((row) => ({
        id: row.id,
        number: row.appointmentNumber,
        customerName: row.customer.name,
        vehicleRegistration: row.vehicle?.registrationNumber ?? '—',
        // No offset: this is a wall-clock time at the workshop.
        scheduledAt: `${fromDateColumn(row.appointmentDate)}T${row.appointmentTime}`,
        serviceType: row.serviceCategory,
        status: row.status,
      })),
    };
  }

  async recentJobCards(workshopId: string, limit: number): Promise<ListResult<JobCardItem>> {
    const rows = await this.prisma.jobCard.findMany({
      where: { workshopId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        jobCardNumber: true,
        status: true,
        createdAt: true,
        customer: { select: { name: true } },
        vehicle: { select: { registrationNumber: true } },
        assignments: { where: { removedAt: null }, select: { mechanic: { select: { name: true } } } },
      },
    });
    return {
      available: true,
      items: rows.map((row) => ({
        id: row.id,
        number: row.jobCardNumber,
        customerName: row.customer.name,
        vehicle: row.vehicle.registrationNumber,
        mechanicName: row.assignments.map((a) => a.mechanic.name).join(', ') || null,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  }
}
