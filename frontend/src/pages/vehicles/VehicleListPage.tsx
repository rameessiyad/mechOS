import { Car, Eye, Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { Link } from 'react-router';
import { DataTable, type Column } from '@/components/data/DataTable';
import { ListToolbar } from '@/components/data/ListToolbar';
import { RowActions } from '@/components/data/RowActions';
import { StatusBadge } from '@/components/data/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePermissions } from '@/features/auth/permissions';
import { useVehicleList } from '@/features/vehicles/api';
import { CategoryIcon, RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { CATEGORY_LABELS, formatOdometer, FUEL_LABELS, toOptions, type VehicleListItem } from '@/features/vehicles/types';
import { useVehicleActions } from '@/features/vehicles/useVehicleActions';
import { useListParams } from '@/hooks/use-list-params';
import { formatCalendarDate } from '@/lib/format';

export function VehicleListPage() {
  const params = useListParams({ sortBy: 'createdAt', sortOrder: 'desc' });
  const query = useVehicleList(params.queryString);
  const actions = useVehicleActions();
  const { canEdit } = usePermissions();

  const columns: Column<VehicleListItem>[] = [
    {
      header: 'Registration',
      sortKey: 'registrationNumber',
      cell: (v) => (
        <Link to={`/vehicles/${v.id}`} className="flex items-center gap-3 hover:text-highlight">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-highlight">
            <CategoryIcon category={v.category} />
          </span>
          <RegistrationPlate value={v.registrationNumber} />
        </Link>
      ),
    },
    { header: 'Category', className: 'hidden 2xl:table-cell', cell: (v) => CATEGORY_LABELS[v.category] },
    {
      header: 'Brand & model',
      sortKey: 'brand',
      className: 'hidden sm:table-cell',
      cell: (v) => (
        <span className="block max-w-48 truncate">
          <span className="font-medium">{v.brand ?? '—'}</span>
          {v.model && <span className="text-muted-foreground"> {v.model}</span>}
        </span>
      ),
    },
    { header: 'Fuel', className: 'hidden lg:table-cell', cell: (v) => (v.fuelType ? FUEL_LABELS[v.fuelType] : '—') },
    {
      header: 'Customer',
      sortKey: 'customer',
      className: 'hidden md:table-cell',
      cell: (v) => <Link to={`/customers/${v.customer.id}`} className="block max-w-44 truncate hover:text-highlight hover:underline">{v.customer.name}</Link>,
    },
    { header: 'Odometer', sortKey: 'odometerReading', className: 'hidden lg:table-cell', cell: (v) => <span className="tabular-nums">{formatOdometer(v.odometerReading) ?? '—'}</span> },
    { header: 'Reg. date', sortKey: 'registrationDate', className: 'hidden xl:table-cell', cell: (v) => (v.registrationDate ? formatCalendarDate(v.registrationDate, { day: 'numeric', month: 'short', year: 'numeric' }) : '—') },
    { header: 'Status', className: 'hidden sm:table-cell', cell: (v) => <StatusBadge active={v.isActive} /> },
    {
      header: 'Actions',
      cell: (v) => (
        <RowActions
          label={v.registrationNumber}
          actions={[
            { label: 'View details', icon: Eye, to: `/vehicles/${v.id}` },
            { label: 'Edit', icon: Pencil, to: `/vehicles/${v.id}/edit`, hidden: !canEdit },
            v.isActive
              ? { label: 'Deactivate', icon: PowerOff, onSelect: () => actions.deactivate(v), hidden: !canEdit }
              : { label: 'Reactivate', icon: Power, onSelect: () => actions.reactivate(v), hidden: !canEdit },
          ]}
        />
      ),
    },
  ];

  const addButton = canEdit && (
    <Button asChild>
      <Link to="/vehicles/new"><Plus /> Register vehicle</Link>
    </Button>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader icon={Car} title="Vehicles" description="Every car and bike your workshop looks after." actions={addButton} />
      <Card className="gap-0 overflow-hidden py-0 shadow-card">
        <ListToolbar
          params={params}
          searchPlaceholder="Search registration, owner, brand or model"
          filters={[
            { key: 'category', label: 'Category', allLabel: 'Cars and bikes', options: toOptions(CATEGORY_LABELS) },
            { key: 'fuelType', label: 'Fuel type', allLabel: 'All fuel types', options: toOptions(FUEL_LABELS) },
            { key: 'status', label: 'Status', allLabel: 'All statuses', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
          ]}
        />
        <DataTable
          query={query}
          columns={columns}
          params={params}
          noun="vehicle"
          empty={
            params.hasFilters ? (
              <EmptyState icon={Car} title="No vehicles match" description="Try a different search or filter." action={<Button variant="outline" size="sm" onClick={params.clear}>Clear filters</Button>} />
            ) : (
              <EmptyState icon={Car} title="No vehicles yet" description="Register a car or bike and link it to its owner." action={addButton} />
            )
          }
        />
      </Card>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
    </div>
  );
}
