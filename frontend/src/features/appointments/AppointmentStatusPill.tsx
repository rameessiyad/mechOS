import { StatusPill } from '@/components/data/StatusPill';
import { APPOINTMENT_STATUS, type AppointmentStatus } from './types';

export function AppointmentStatusPill({ status }: { status: AppointmentStatus }) {
  return <StatusPill {...APPOINTMENT_STATUS[status]} />;
}
