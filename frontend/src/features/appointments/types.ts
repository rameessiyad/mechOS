import type { Tone } from '@/components/data/StatusPill';
import type { FuelType, VehicleCategory } from '@/features/vehicles/types';

export const APPOINTMENT_STATUS = {
  SCHEDULED: { label: 'Scheduled', tone: 'info' },
  CONFIRMED: { label: 'Confirmed', tone: 'active' },
  CHECKED_IN: { label: 'Checked in', tone: 'warning' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  NO_SHOW: { label: 'No show', tone: 'neutral' },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const SERVICE_CATEGORY_LABELS = {
  GENERAL_SERVICE: 'General service',
  PERIODIC_MAINTENANCE: 'Periodic maintenance',
  REPAIR: 'Repair',
  BODY_PAINT: 'Body and paint',
  ELECTRICAL: 'Electrical',
  AC_SERVICE: 'AC service',
  TYRE_WHEEL: 'Tyres and wheels',
  WASHING_DETAILING: 'Washing and detailing',
  INSPECTION: 'Inspection',
  OTHER: 'Other',
} as const;

export type AppointmentStatus = keyof typeof APPOINTMENT_STATUS;
export type ServiceCategory = keyof typeof SERVICE_CATEGORY_LABELS;

export interface Appointment {
  id: string;
  appointmentNumber: string;
  /** YYYY-MM-DD */
  appointmentDate: string;
  /** HH:mm, workshop time */
  appointmentTime: string;
  serviceCategory: ServiceCategory;
  description: string | null;
  notes: string | null;
  status: AppointmentStatus;
  createdAt: string;
  customer: { id: string; name: string; customerCode: string; phone: string };
  vehicle: {
    id: string;
    registrationNumber: string;
    category: VehicleCategory;
    brand: string | null;
    model: string | null;
    fuelType: FuelType | null;
    odometerReading: number | null;
  } | null;
  advisor: { id: string; name: string } | null;
  jobCard: { id: string; jobCardNumber: string } | null;
  allowedStatuses: AppointmentStatus[];
}

/** "14:30" -> "2:30 pm" */
export const formatTime = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
};

export const isOpenAppointment = (status: AppointmentStatus) => status === 'SCHEDULED' || status === 'CONFIRMED';
