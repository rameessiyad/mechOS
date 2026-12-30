import { ClipboardPlus } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppointment } from '@/features/appointments/api';
import { isOpenAppointment } from '@/features/appointments/types';
import { CheckInForm } from '@/features/job-cards/CheckInForm';
import { usePrefill } from '@/features/job-cards/usePrefill';

export function CheckInPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const appointmentId = params.get('appointmentId') ?? undefined;
  const query = useAppointment(appointmentId);
  const appointment = query.data;
  const prefill = usePrefill(
    appointment?.customer.id ?? params.get('customerId') ?? undefined,
    appointment?.vehicle?.id ?? params.get('vehicleId') ?? undefined,
  );
  const loading = (appointmentId && query.isLoading) || prefill.loading;
  const unusable = appointmentId && (query.isError || (appointment && !isOpenAppointment(appointment.status)));

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        icon={ClipboardPlus}
        title="Vehicle check-in"
        description={appointment ? `From booking ${appointment.appointmentNumber}` : 'Record the vehicle as it arrives and open a job card.'}
        back={appointmentId ? { to: `/appointments/${appointmentId}`, label: 'Back to appointment' } : { to: '/job-cards', label: 'All job cards' }}
      />
      {unusable ? (
        <EmptyState icon={ClipboardPlus} title="This appointment cannot be checked in" description="It may already be checked in, cancelled or closed." action={<Button asChild size="sm"><Link to="/appointments">All appointments</Link></Button>} />
      ) : loading ? (
        <Skeleton className="h-112" />
      ) : (
        <CheckInForm
          appointmentId={appointment?.id}
          initialCustomer={appointment?.customer ?? prefill.customer}
          initialVehicle={prefill.vehicle}
          initialComplaint={appointment?.notes ?? appointment?.description ?? undefined}
          initialAdvisorId={appointment?.advisor?.id}
          onCreated={(jobCard) => void navigate(`/job-cards/${jobCard.id}`, { replace: true })}
          onCancel={() => void navigate(-1)}
        />
      )}
    </div>
  );
}
