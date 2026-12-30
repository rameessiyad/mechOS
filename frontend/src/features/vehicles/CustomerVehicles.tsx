import { Car, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { StatusBadge } from '@/components/data/StatusBadge';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCalendarDate } from '@/lib/format';
import { useVehicleList } from './api';
import { CategoryIcon, RegistrationPlate } from './RegistrationPlate';
import { formatOdometer, vehicleTitle } from './types';

/** All vehicles of one customer, as cards. */
export function CustomerVehicles({ customerId, addLink }: { customerId: string; addLink?: string }) {
  const query = useVehicleList(`customerId=${customerId}&pageSize=100`);
  const addButton = addLink && (
    <Button asChild size="sm">
      <Link to={addLink}><Plus /> Add vehicle</Link>
    </Button>
  );

  if (!query.data) {
    return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton className="h-32" />;
  }
  if (query.data.total === 0) {
    return <EmptyState icon={Car} title="No vehicles registered" description="Vehicles owned by this customer appear here." action={addButton} />;
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{query.data.total} vehicle{query.data.total === 1 ? '' : 's'}</p>
        {addButton}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {query.data.items.map((vehicle) => (
          <li key={vehicle.id}>
            <Link to={`/vehicles/${vehicle.id}`} className="grid gap-3 rounded-xl border bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-highlight/50">
              <div className="flex items-center justify-between gap-2">
                <RegistrationPlate value={vehicle.registrationNumber} />
                <StatusBadge active={vehicle.isActive} />
              </div>
              <p className="flex items-center gap-2 font-medium">
                <CategoryIcon category={vehicle.category} className="text-highlight" />
                {vehicleTitle(vehicle) || 'Make and model not recorded'}
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Odometer</dt>
                  <dd className="font-medium">{formatOdometer(vehicle.odometerReading) ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last service</dt>
                  <dd className="font-medium">{vehicle.lastServiceDate ? formatCalendarDate(vehicle.lastServiceDate, { day: 'numeric', month: 'short', year: 'numeric' }) : 'None recorded'}</dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
