import { Injectable } from '@nestjs/common';
import type {
  AppointmentItem,
  DailyReceipts,
  DashboardSummary,
  JobCardItem,
  ListResult,
} from './dashboard.types.js';

export type OperationalFigures = Omit<DashboardSummary, 'asOf' | 'today' | 'todaysRevenuePaise'>;

const notYet = () => ({ value: 0, available: false });

/**
 * The single place business data enters the dashboard. No appointment, job card or payment
 * tables exist yet, so every method reports "not available". Each later module replaces its
 * method with a query filtered by `workshopId`; nothing else in the dashboard has to change.
 */
@Injectable()
export class DashboardDataSource {
  async figures(_workshopId: string, _today: string): Promise<OperationalFigures> {
    return {
      todaysAppointments: notYet(),
      activeJobCards: notYet(),
      vehiclesUnderService: notYet(),
      pendingPaymentsPaise: { ...notYet(), invoiceCount: 0 },
      completedJobsThisMonth: notYet(),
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
    _workshopId: string,
    _after: Date,
    _limit: number,
  ): Promise<ListResult<AppointmentItem>> {
    return { available: false, items: [] };
  }

  async recentJobCards(_workshopId: string, _limit: number): Promise<ListResult<JobCardItem>> {
    return { available: false, items: [] };
  }
}
