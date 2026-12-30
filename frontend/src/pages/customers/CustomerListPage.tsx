import { Eye, Pencil, Plus, Power, PowerOff, Trash2, Users } from 'lucide-react';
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
import { useCustomerList } from '@/features/customers/api';
import type { CustomerListItem } from '@/features/customers/types';
import { useCustomerActions } from '@/features/customers/useCustomerActions';
import { useListParams } from '@/hooks/use-list-params';
import { formatDate } from '@/lib/format';

export function CustomerListPage() {
  const params = useListParams({ sortBy: 'createdAt', sortOrder: 'desc' });
  const query = useCustomerList(params.queryString);
  const actions = useCustomerActions();
  const { canEdit, canDelete } = usePermissions();

  const columns: Column<CustomerListItem>[] = [
    {
      header: 'Customer',
      sortKey: 'name',
      cell: (c) => (
        <Link to={`/customers/${c.id}`} className="group flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-highlight">
            {c.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block max-w-56 truncate font-semibold group-hover:text-highlight">{c.name}</span>
            <span className="block text-xs text-muted-foreground md:hidden">{c.phone}</span>
          </span>
        </Link>
      ),
    },
    { header: 'Code', sortKey: 'customerCode', className: 'hidden sm:table-cell', cell: (c) => <span className="font-mono text-xs text-muted-foreground">{c.customerCode}</span> },
    { header: 'Phone', className: 'hidden md:table-cell', cell: (c) => <span className="tabular-nums">{c.phone}</span> },
    { header: 'Email', className: 'hidden xl:table-cell', cell: (c) => <span className="block max-w-52 truncate">{c.email ?? '—'}</span> },
    { header: 'City', sortKey: 'city', className: 'hidden lg:table-cell', cell: (c) => c.city ?? '—' },
    { header: 'Vehicles', sortKey: 'vehicles', className: 'hidden sm:table-cell', cell: (c) => <span className="tabular-nums">{c.vehicleCount}</span> },
    { header: 'Registered', sortKey: 'createdAt', className: 'hidden lg:table-cell', cell: (c) => formatDate(c.createdAt) },
    { header: 'Status', cell: (c) => <StatusBadge active={c.isActive} /> },
    {
      header: 'Actions',
      cell: (c) => (
        <RowActions
          label={c.name}
          actions={[
            { label: 'View details', icon: Eye, to: `/customers/${c.id}` },
            { label: 'Edit', icon: Pencil, to: `/customers/${c.id}/edit`, hidden: !canEdit },
            c.isActive
              ? { label: 'Deactivate', icon: PowerOff, onSelect: () => actions.deactivate(c), hidden: !canEdit }
              : { label: 'Reactivate', icon: Power, onSelect: () => actions.reactivate(c), hidden: !canEdit },
            // Customers with vehicles can only be deactivated.
            { label: 'Delete', icon: Trash2, destructive: true, onSelect: () => actions.remove(c), hidden: !canDelete || c.vehicleCount > 0 },
          ]}
        />
      ),
    },
  ];

  const addButton = canEdit && (
    <Button asChild>
      <Link to="/customers/new"><Plus /> Add customer</Link>
    </Button>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader icon={Users} title="Customers" description="Profiles, contact details and the vehicles they own." actions={addButton} />
      <Card className="gap-0 overflow-hidden py-0 shadow-card">
        <ListToolbar
          params={params}
          searchPlaceholder="Search name, phone, email or code"
          filters={[{ key: 'status', label: 'Status', allLabel: 'All statuses', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] }]}
        />
        <DataTable
          query={query}
          columns={columns}
          params={params}
          noun="customer"
          empty={
            params.hasFilters ? (
              <EmptyState icon={Users} title="No customers match" description="Try a different search or filter." action={<Button variant="outline" size="sm" onClick={params.clear}>Clear filters</Button>} />
            ) : (
              <EmptyState icon={Users} title="No customers yet" description="Add your first customer to start registering vehicles." action={addButton} />
            )
          }
        />
      </Card>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
    </div>
  );
}
