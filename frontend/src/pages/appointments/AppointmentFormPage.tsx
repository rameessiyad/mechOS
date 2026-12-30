import { CalendarPlus } from 'lucide-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { ErrorState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppointment } from '@/features/appointments/api';
import { AppointmentForm } from '@/features/appointments/AppointmentForm';
import { isOpenAppointment } from '@/features/appointments/types';
import { usePrefill } from '@/features/job-cards/usePrefill';

export function AppointmentFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const existing = useAppointment(id);
  const appointment = existing.data;
  const prefill = usePrefill(id ? undefined : (params.get('customerId') ?? undefined), id ? undefined : (params.get('vehicleId') ?? undefined));

  if (id && appointment && !isOpenAppointment(appointment.status)) return <Navigate to={`/appointments/${id}`} replace />;

  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        icon={CalendarPlus}
        title={id ? `Edit ${appointment?.appointmentNumber ?? 'appointment'}` : 'Book appointment'}
        back={{ to: id ? `/appointments/${id}` : '/appointments', label: id ? 'Back to appointment' : 'All appointments' }}
      />
      <Card className="shadow-card">
        <CardContent>
          {id && existing.isError ? (
            <ErrorState error={existing.error} onRetry={() => void existing.refetch()} />
          ) : (id && !appointment) || prefill.loading ? (
            <Skeleton className="h-96" />
          ) : (
            <AppointmentForm
              appointment={appointment}
              initialCustomer={appointment?.customer ?? prefill.customer}
              initialVehicle={appointment ? appointment.vehicle : prefill.vehicle}
              initialDate={params.get('date') ?? undefined}
              onSaved={(saved) => void navigate(`/appointments/${saved.id}`, { replace: true })}
              onCancel={() => void navigate(-1)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
