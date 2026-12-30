import { CalendarCheck, CircleCheckBig, CircleSlash, UserX, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { Confirmation } from '@/components/feedback/ConfirmDialog';
import { getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { useAppointmentStatus } from './api';
import type { Appointment, AppointmentStatus } from './types';

export const STATUS_ACTIONS: Partial<Record<AppointmentStatus, { label: string; icon: LucideIcon; confirm?: string; destructive?: boolean }>> = {
  CONFIRMED: { label: 'Confirm', icon: CalendarCheck },
  COMPLETED: { label: 'Mark completed', icon: CircleCheckBig, confirm: 'The booking will be closed.' },
  CANCELLED: { label: 'Cancel booking', icon: CircleSlash, confirm: 'A cancelled booking cannot be reopened.', destructive: true },
  NO_SHOW: { label: 'No show', icon: UserX, confirm: 'Record that the customer did not arrive. This cannot be undone.', destructive: true },
};

export function useAppointmentActions() {
  const mutation = useAppointmentStatus();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const apply = (appointment: Appointment, status: AppointmentStatus) =>
    mutation.mutate(
      { id: appointment.id, status },
      {
        onSuccess: () => toast.success(`${appointment.appointmentNumber} updated.`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  const change = (appointment: Appointment, status: AppointmentStatus) => {
    const action = STATUS_ACTIONS[status];
    if (!action?.confirm) return apply(appointment, status);
    setConfirmation({
      title: `${action.label}: ${appointment.appointmentNumber}?`,
      description: action.confirm,
      actionLabel: action.label,
      destructive: action.destructive,
      onConfirm: () => apply(appointment, status),
    });
  };

  return { change, pending: mutation.isPending, confirmation, close: () => setConfirmation(null) };
}
