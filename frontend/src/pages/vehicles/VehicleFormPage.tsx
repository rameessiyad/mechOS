import { CarFront } from 'lucide-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { ErrorState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { usePermissions } from '@/features/auth/permissions';
import { useCustomer } from '@/features/customers/api';
import { useVehicle } from '@/features/vehicles/api';
import { VehicleForm } from '@/features/vehicles/VehicleForm';

export function VehicleFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const vehicle = useVehicle(id);
  // "Add vehicle" on a customer profile preselects that customer.
  const presetId = id ? undefined : (params.get('customerId') ?? undefined);
  const preset = useCustomer(presetId);
  const { canEdit } = usePermissions();

  const back = id
    ? { to: `/vehicles/${id}`, label: 'Back to vehicle' }
    : presetId
      ? { to: `/customers/${presetId}`, label: 'Back to customer' }
      : { to: '/vehicles', label: 'All vehicles' };

  if (!canEdit) return <Navigate to={back.to} replace />;

  const loading = (id && !vehicle.data && !vehicle.isError) || (presetId && preset.isPending);

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader icon={CarFront} title={id ? 'Edit vehicle' : 'Register vehicle'} description={id ? vehicle.data?.registrationNumber : 'Only the owner, registration number and category are required.'} back={back} />
      <Card className="shadow-card">
        <CardContent>
          {loading ? (
            <Skeleton className="h-96" />
          ) : id && !vehicle.data ? (
            <ErrorState error={vehicle.error} onRetry={() => void vehicle.refetch()} />
          ) : (
            <VehicleForm
              key={id ?? presetId ?? 'new'}
              vehicle={vehicle.data}
              initialCustomer={vehicle.data?.customer ?? (preset.data?.isActive ? preset.data : null)}
              onCancel={() => void navigate(back.to)}
              onSaved={(saved) => void navigate(`/vehicles/${saved.id}`)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
