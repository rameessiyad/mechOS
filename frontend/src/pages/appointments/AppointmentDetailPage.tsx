import { CalendarDays, Car, ClipboardList, ClipboardPlus, Clock, Pencil, UserRound, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/States';
import { DetailCard } from '@/components/profile/DetailList';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppointment } from '@/features/appointments/api';
import { AppointmentStatusPill } from '@/features/appointments/AppointmentStatusPill';
import { formatTime, isOpenAppointment, SERVICE_CATEGORY_LABELS } from '@/features/appointments/types';
import { STATUS_ACTIONS, useAppointmentActions } from '@/features/appointments/useAppointmentActions';
import { usePermissions } from '@/features/auth/permissions';
import { formatOdometer, FUEL_LABELS, vehicleTitle } from '@/features/vehicles/types';
import { formatCalendarDate, formatDateTime } from '@/lib/format';

export function AppointmentDetailPage() {
  const { id = '' } = useParams();
  const query = useAppointment(id);
  const actions = useAppointmentActions();
  const { canEdit } = usePermissions();

  if (!query.data) {
    return query.isError ? (
      <EmptyState icon={CalendarDays} title="Appointment could not be loaded" description={query.error.message} action={<Button asChild size="sm"><Link to="/appointments">All appointments</Link></Button>} />
    ) : (
      <div role="status" aria-label="Loading appointment" className="grid gap-4"><Skeleton className="h-36" /><Skeleton className="h-64" /></div>
    );
  }
  const appointment = query.data;
  const { customer, vehicle, jobCard } = appointment;
  const date = formatCalendarDate(appointment.appointmentDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <ProfileHeader
        back={{ to: '/appointments', label: 'All appointments' }}
        avatar={<CalendarDays className="size-7" />}
        title={appointment.appointmentNumber}
        badges={<AppointmentStatusPill status={appointment.status} />}
        meta={[
          { icon: CalendarDays, content: date },
          { icon: Clock, content: formatTime(appointment.appointmentTime) },
          { icon: Wrench, content: SERVICE_CATEGORY_LABELS[appointment.serviceCategory] },
        ]}
        actions={
          <>
            {jobCard && <Button asChild><Link to={`/job-cards/${jobCard.id}`}><ClipboardList /> {jobCard.jobCardNumber}</Link></Button>}
            {canEdit && isOpenAppointment(appointment.status) && (
              <>
                <Button asChild><Link to={`/job-cards/new?appointmentId=${appointment.id}`}><ClipboardPlus /> Check in</Link></Button>
                <Button asChild variant="outline"><Link to={`/appointments/${appointment.id}/edit`}><Pencil /> Edit</Link></Button>
              </>
            )}
            {canEdit && appointment.allowedStatuses.map((status) => {
              const action = STATUS_ACTIONS[status];
              if (!action) return null;
              return (
                <Button key={status} variant={action.destructive ? 'ghost' : 'outline'} disabled={actions.pending} onClick={() => actions.change(appointment, status)}>
                  <action.icon /> {action.label}
                </Button>
              );
            })}
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <DetailCard
          icon={Wrench}
          title="Booking"
          details={[
            { label: 'Service category', value: SERVICE_CATEGORY_LABELS[appointment.serviceCategory], wide: true },
            { label: 'Service requested', value: appointment.description, wide: true },
            { label: 'Complaint and notes', value: appointment.notes, wide: true },
            { label: 'Service advisor', value: appointment.advisor?.name, wide: true },
            { label: 'Booked on', value: formatDateTime(appointment.createdAt), wide: true },
          ]}
        />
        <DetailCard
          icon={UserRound}
          title="Customer"
          action={<Link to={`/customers/${customer.id}`} className="text-sm text-highlight hover:underline">View profile</Link>}
          details={[
            { label: 'Name', value: customer.name, wide: true },
            { label: 'Customer code', value: customer.customerCode, wide: true },
            { label: 'Phone', value: <a href={`tel:${customer.phone}`} className="hover:text-highlight">{customer.phone}</a>, wide: true },
          ]}
        />
        <DetailCard
          icon={Car}
          title="Vehicle"
          action={vehicle && <Link to={`/vehicles/${vehicle.id}`} className="text-sm text-highlight hover:underline">View vehicle</Link>}
          details={
            vehicle
              ? [
                  { label: 'Registration', value: <span className="font-mono">{vehicle.registrationNumber}</span>, wide: true },
                  { label: 'Brand and model', value: vehicleTitle(vehicle), wide: true },
                  { label: 'Fuel type', value: vehicle.fuelType && FUEL_LABELS[vehicle.fuelType] },
                  { label: 'Odometer', value: formatOdometer(vehicle.odometerReading) },
                ]
              : [{ label: 'Vehicle', value: 'Not selected yet. It is chosen at check-in.', wide: true }]
          }
        />
      </div>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
    </div>
  );
}
