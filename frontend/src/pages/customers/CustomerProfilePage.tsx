import { CalendarPlus, Car, History, Mail, MapPin, Pencil, Phone, Plus, Power, PowerOff, Trash2, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { StatusBadge } from '@/components/data/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { DetailCard } from '@/components/profile/DetailList';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePermissions } from '@/features/auth/permissions';
import { useCustomer, useCustomerActivity } from '@/features/customers/api';
import { CUSTOMER_TYPE_LABELS } from '@/features/customers/types';
import { useCustomerActions } from '@/features/customers/useCustomerActions';
import { CustomerVehicles } from '@/features/vehicles/CustomerVehicles';
import { formatDate, formatDateTime } from '@/lib/format';

function Activity({ id }: { id: string }) {
  const query = useCustomerActivity(id);
  if (!query.data) {
    return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton className="h-32" />;
  }
  return (
    <div className="grid gap-5">
      <ol className="grid gap-5 border-l pl-5">
        {query.data.items.map((item) => (
          <li key={item.id} className="relative">
            <span aria-hidden="true" className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-highlight bg-card" />
            <p className="text-sm font-medium">{item.title}{item.detail && <span className="text-muted-foreground"> · {item.detail}</span>}</p>
            <time dateTime={item.occurredAt} className="text-xs text-muted-foreground">{formatDateTime(item.occurredAt)}</time>
          </li>
        ))}
      </ol>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <History className="size-3.5" /> Invoice history will appear here once billing is available.
      </p>
    </div>
  );
}

export function CustomerProfilePage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = useCustomer(id);
  const { canEdit, canDelete } = usePermissions();
  const actions = useCustomerActions(async () => {
    // Leave the profile before its cached record is discarded.
    await navigate('/customers', { replace: true, flushSync: true });
  });
  const back = { to: '/customers', label: 'All customers' };

  if (!query.data) {
    return query.isError ? (
      <EmptyState icon={UserRound} title="Customer could not be loaded" description={query.error.message} action={<Button asChild size="sm"><Link to="/customers">All customers</Link></Button>} />
    ) : (
      <div role="status" aria-label="Loading customer" className="grid gap-4"><Skeleton className="h-36" /><Skeleton className="h-64" /></div>
    );
  }
  const customer = query.data;
  const tab = params.get('tab') ?? 'overview';
  const addVehicle = canEdit && customer.isActive ? `/vehicles/new?customerId=${customer.id}` : undefined;
  const address = [customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(', ');

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <ProfileHeader
        back={back}
        avatar={<span className="font-display text-xl font-semibold">{customer.name.slice(0, 2).toUpperCase()}</span>}
        title={customer.name}
        badges={<><span className="rounded-md border bg-muted px-2 py-0.5 font-mono text-xs">{customer.customerCode}</span><StatusBadge active={customer.isActive} /></>}
        meta={[
          { icon: Phone, content: <a href={`tel:${customer.phone}`} className="hover:text-highlight">{customer.phone}</a> },
          ...(customer.email ? [{ icon: Mail, content: <a href={`mailto:${customer.email}`} className="hover:text-highlight">{customer.email}</a> }] : []),
          ...(customer.city ? [{ icon: MapPin, content: customer.city }] : []),
        ]}
        actions={
          <>
            {addVehicle && <Button asChild><Link to={addVehicle}><Plus /> Add vehicle</Link></Button>}
            {canEdit && customer.isActive && <Button asChild variant="outline"><Link to={`/appointments/new?customerId=${customer.id}`}><CalendarPlus /> Book appointment</Link></Button>}
            {canEdit && <Button asChild variant="outline"><Link to={`/customers/${customer.id}/edit`}><Pencil /> Edit</Link></Button>}
            {canEdit && (customer.isActive ? (
              <Button variant="outline" onClick={() => actions.deactivate(customer)}><PowerOff /> Deactivate</Button>
            ) : (
              <Button variant="outline" onClick={() => actions.reactivate(customer)}><Power /> Reactivate</Button>
            ))}
            {canDelete && customer.vehicleCount === 0 && (
              <Button variant="ghost" className="text-destructive" onClick={() => actions.remove(customer)}><Trash2 /> Delete</Button>
            )}
          </>
        }
      />

      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value }, { replace: true })} className="gap-4">
        <TabsList>
          <TabsTrigger value="overview" className="px-4"><UserRound /> Overview</TabsTrigger>
          <TabsTrigger value="vehicles" className="px-4"><Car /> Vehicles ({customer.vehicleCount})</TabsTrigger>
          <TabsTrigger value="activity" className="px-4"><History /> Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="grid gap-4 lg:grid-cols-2">
          <DetailCard
            icon={UserRound}
            title="Customer information"
            details={[
              { label: 'Type', value: CUSTOMER_TYPE_LABELS[customer.customerType] },
              { label: 'Registered', value: formatDate(customer.createdAt) },
              { label: 'Phone', value: customer.phone },
              { label: 'Alternate phone', value: customer.alternatePhone },
              { label: 'Email', value: customer.email, wide: true },
              ...(customer.customerType === 'BUSINESS' || customer.gstNumber ? [{ label: 'GSTIN', value: customer.gstNumber, wide: true }] : []),
            ]}
          />
          <DetailCard
            icon={MapPin}
            title="Address and notes"
            details={[
              { label: 'Address', value: address, wide: true },
              { label: 'Notes', value: customer.notes, wide: true },
            ]}
          />
        </TabsContent>
        <TabsContent value="vehicles">
          <CustomerVehicles customerId={customer.id} addLink={addVehicle} />
        </TabsContent>
        <TabsContent value="activity">
          <Card className="shadow-card"><CardContent><Activity id={customer.id} /></CardContent></Card>
        </TabsContent>
      </Tabs>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
    </div>
  );
}
