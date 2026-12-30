import type { AppointmentStatus } from '../generated/prisma/enums.js';

/** Statuses a user may set by hand. CHECKED_IN is reached only through vehicle check-in. */
const MANUAL: Record<AppointmentStatus, AppointmentStatus[]> = {
  SCHEDULED: ['CONFIRMED', 'CANCELLED', 'NO_SHOW'],
  CONFIRMED: ['CANCELLED', 'NO_SHOW'],
  CHECKED_IN: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

/** Bookings that can still be edited or checked in. */
export const OPEN_APPOINTMENTS: AppointmentStatus[] = ['SCHEDULED', 'CONFIRMED'];

/** Nobody can be marked absent before the day of the booking. */
export const allowedStatuses = (
  status: AppointmentStatus,
  appointmentDate: string,
  today: string,
): AppointmentStatus[] =>
  MANUAL[status].filter((next) => next !== 'NO_SHOW' || appointmentDate <= today);
