import { fromDateColumn } from '../common/dates.js';
import type { Prisma } from '../generated/prisma/client.js';
import { allowedStatuses } from './appointment-status.js';

export const appointmentSelect = {
  id: true,
  appointmentNumber: true,
  appointmentDate: true,
  appointmentTime: true,
  serviceCategory: true,
  description: true,
  notes: true,
  status: true,
  createdAt: true,
  customer: { select: { id: true, name: true, customerCode: true, phone: true } },
  vehicle: {
    select: {
      id: true,
      registrationNumber: true,
      category: true,
      brand: true,
      model: true,
      fuelType: true,
      odometerReading: true,
    },
  },
  advisor: { select: { id: true, name: true } },
  jobCard: { select: { id: true, jobCardNumber: true } },
} satisfies Prisma.AppointmentSelect;

type Row = Prisma.AppointmentGetPayload<{ select: typeof appointmentSelect }>;

export function toAppointment(row: Row, today: string) {
  const appointmentDate = fromDateColumn(row.appointmentDate);
  return {
    ...row,
    appointmentDate,
    allowedStatuses: allowedStatuses(row.status, appointmentDate, today),
  };
}
