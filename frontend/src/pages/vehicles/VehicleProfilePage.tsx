import { CalendarPlus, Car, ClipboardPlus, Fuel, Gauge, History, Pencil, Power, PowerOff, UserRound, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { StatusBadge } from '@/components/data/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { DetailCard } from '@/components/profile/DetailList';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermissions } from '@/features/auth/permissions';
import { useServiceHistory, useVehicle } from '@/features/vehicles/api';
import { CategoryIcon, RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { CATEGORY_LABELS, formatOdometer, FUEL_LABELS, TRANSMISSION_LABELS, vehicleTitle } from '@/features/vehicles/types';
import { useVehicleActions } from '@/features/vehicles/useVehicleActions';
import { formatCalendarDate, formatDate } from '@/lib/format';

function ServiceHistory({ id }: { id: string }) {
  const query = useServiceHistory(id);
  if (!query.data) {
    return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton className="h-28" />;
  }
  if (query.data.items.length === 0) {
    return <EmptyState icon={Wrench} title="No service history" description={query.data.available ? 'No services have been recorded for this vehicle.' : 'Services, repairs, parts and invoices will appear here once job cards are available.'} />;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {['Job card', 'Date', 'Odometer', 'Work done', 'Invoice'].map((heading) => <TableHead key={heading}>{heading}</TableHead>)}
        </TableRow>
      </TableHeader>
      <TableBody>
        {query.data.items.map((record) => (
          <TableRow key={record.id}>
            <TableCell className="font-medium"><Link to={`/job-cards/${record.id}`} className="hover:text-highlight">{record.jobCardNumber}</Link></TableCell>
            <TableCell>{formatDate(record.servicedAt)}</TableCell>
            <TableCell>{formatOdometer(record.odometerReading) ?? '—'}</TableCell>
            <TableCell>{record.summary}</TableCell>
            <TableCell>{record.invoiceNumber ?? '—'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function VehicleProfilePage() {
  const { id = '' } = useParams();
  const query = useVehicle(id);
  const actions = useVehicleActions();
  const { canEdit } = usePermissions();

  if (!query.data) {
    return query.isError ? (
      <EmptyState icon={Car} title="Vehicle could not be loaded" description={query.error.message} action={<Button asChild size="sm"><Link to="/vehicles">All vehicles</Link></Button>} />
    ) : (
      <div role="status" aria-label="Loading vehicle" className="grid gap-4"><Skeleton className="h-36" /><Skeleton className="h-64" /></div>
    );
  }
  const vehicle = query.data;
  const owner = vehicle.customer;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <ProfileHeader
        back={{ to: '/vehicles', label: 'All vehicles' }}
        avatar={<CategoryIcon category={vehicle.category} className="size-7" />}
        title={<RegistrationPlate value={vehicle.registrationNumber} className="px-3.5 py-1 text-xl" />}
        badges={<StatusBadge active={vehicle.isActive} />}
        meta={[
          { icon: Car, content: vehicleTitle(vehicle) || CATEGORY_LABELS[vehicle.category] },
          ...(vehicle.fuelType ? [{ icon: Fuel, content: FUEL_LABELS[vehicle.fuelType] }] : []),
          { icon: Gauge, content: formatOdometer(vehicle.odometerReading) ?? 'Odometer not recorded' },
        ]}
        actions={
          <>
            <Button asChild variant="outline"><Link to={`/customers/${owner.id}`}><UserRound /> Owner profile</Link></Button>
            {canEdit && vehicle.isActive && (
              <>
                <Button asChild><Link to={`/job-cards/new?vehicleId=${vehicle.id}`}><ClipboardPlus /> Check in</Link></Button>
                <Button asChild variant="outline"><Link to={`/appointments/new?vehicleId=${vehicle.id}`}><CalendarPlus /> Book</Link></Button>
              </>
            )}
            {canEdit && <Button asChild variant="outline"><Link to={`/vehicles/${vehicle.id}/edit`}><Pencil /> Edit</Link></Button>}
            {canEdit && (vehicle.isActive ? (
              <Button variant="outline" onClick={() => actions.deactivate(vehicle)}><PowerOff /> Deactivate</Button>
            ) : (
              <Button variant="outline" onClick={() => actions.reactivate(vehicle)}><Power /> Reactivate</Button>
            ))}
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DetailCard
          icon={Car}
          title="Vehicle information"
          details={[
            { label: 'Category', value: CATEGORY_LABELS[vehicle.category] },
            { label: 'Brand', value: vehicle.brand },
            { label: 'Model', value: vehicle.model },
            { label: 'Variant', value: vehicle.variant },
            { label: 'Manufacturing year', value: vehicle.manufacturingYear },
            { label: 'Fuel type', value: vehicle.fuelType && FUEL_LABELS[vehicle.fuelType] },
            { label: 'Transmission', value: vehicle.transmissionType && TRANSMISSION_LABELS[vehicle.transmissionType] },
            { label: 'Odometer', value: formatOdometer(vehicle.odometerReading) },
            { label: 'Chassis number', value: vehicle.chassisNumber },
            { label: 'Engine number', value: vehicle.engineNumber },
            { label: 'Colour', value: vehicle.color },
            { label: 'Registration date', value: vehicle.registrationDate && formatCalendarDate(vehicle.registrationDate, { day: 'numeric', month: 'short', year: 'numeric' }) },
            { label: 'Notes', value: vehicle.notes, wide: true },
          ]}
        />
        <DetailCard
          icon={UserRound}
          title="Owner"
          action={<Link to={`/customers/${owner.id}`} className="text-sm text-highlight hover:underline">View profile</Link>}
          details={[
            { label: 'Name', value: owner.name, wide: true },
            { label: 'Phone', value: <a href={`tel:${owner.phone}`} className="hover:text-highlight">{owner.phone}</a>, wide: true },
            { label: 'Email', value: owner.email, wide: true },
            { label: 'Address', value: [owner.address, owner.city, owner.state, owner.pincode].filter(Boolean).join(', '), wide: true },
          ]}
        />
      </div>

      <Card className="overflow-hidden pb-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg icon-tile"><History className="size-4" /></span><h2>Service history</h2></CardTitle>
        </CardHeader>
        <CardContent className="px-0 sm:px-0"><ServiceHistory id={vehicle.id} /></CardContent>
      </Card>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
    </div>
  );
}
