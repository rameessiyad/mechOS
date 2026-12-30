// Mirrored in frontend/src/features/dashboard/types.ts.
// Money is always an integer number of paise, so no rounding errors creep into totals.

/** `available` is false while the module that records this figure does not exist. */
export interface Metric {
  value: number;
  available: boolean;
}

export interface DashboardSummary {
  asOf: string;
  today: string;
  todaysAppointments: Metric;
  activeJobCards: Metric;
  vehiclesUnderService: Metric;
  todaysRevenuePaise: Metric;
  pendingPaymentsPaise: Metric & { invoiceCount: number };
  completedJobsThisMonth: Metric;
}

export type RevenueRange = 'daily' | 'weekly' | 'monthly';

/** Money actually received on one calendar day in the workshop's time zone. */
export interface DailyReceipts {
  date: string;
  amountPaise: number;
}

export interface RevenuePoint {
  from: string;
  to: string;
  amountPaise: number;
}

export interface RevenueOverview {
  available: boolean;
  range: RevenueRange;
  totalPaise: number;
  points: RevenuePoint[];
}

export interface AppointmentItem {
  id: string;
  number: string;
  customerName: string;
  vehicleRegistration: string;
  scheduledAt: string;
  serviceType: string;
  status: string;
}

export interface JobCardItem {
  id: string;
  number: string;
  customerName: string;
  vehicle: string;
  mechanicName: string | null;
  status: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  type: 'WORKSHOP_CREATED' | 'WORKSHOP_UPDATED' | 'USER_ADDED' | 'CUSTOMER_ADDED' | 'VEHICLE_ADDED';
  title: string;
  detail: string;
  occurredAt: string;
}

export interface ListResult<T> {
  available: boolean;
  items: T[];
}
