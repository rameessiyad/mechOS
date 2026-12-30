import { ClipboardList, ClipboardPlus, Kanban, Printer, Table2 } from 'lucide-react';
import { Link } from 'react-router';
import { DataTable, type Column } from '@/components/data/DataTable';
import { ListToolbar } from '@/components/data/ListToolbar';
import { ViewToggle } from '@/components/data/ViewToggle';
import { EmptyState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePermissions } from '@/features/auth/permissions';
import { useJobCardList } from '@/features/job-cards/api';
import { JobBoard } from '@/features/job-cards/JobBoard';
import { JobStatusPill } from '@/features/job-cards/JobStatusPill';
import { isOverdue, JOB_STATUS, type JobCardListItem } from '@/features/job-cards/types';
import { useStaff } from '@/features/staff/api';
import { RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { vehicleTitle } from '@/features/vehicles/types';
import { useListParams } from '@/hooks/use-list-params';
import { formatDate, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

export function JobCardsPage() {
  const params = useListParams({ sortBy: 'createdAt', sortOrder: 'desc' });
  const view = params.get('view') === 'board' ? 'board' : 'table';
  // `view` is a screen preference, not something the API accepts.
  const request = new URLSearchParams(params.queryString);
  request.delete('view');
  const query = useJobCardList(request.toString(), view === 'table');
  const mechanics = useStaff('mechanic');
  const { canEdit } = usePermissions();

  const columns: Column<JobCardListItem>[] = [
    {
      header: 'Job card',
      sortKey: 'jobCardNumber',
      cell: (j) => <Link to={`/job-cards/${j.id}`} className="font-semibold hover:text-highlight">{j.jobCardNumber}</Link>,
    },
    {
      header: 'Customer',
      sortKey: 'customer',
      cell: (j) => (
        <span className="grid">
          <Link to={`/customers/${j.customer.id}`} className="font-medium hover:text-highlight">{j.customer.name}</Link>
          <span className="text-xs text-muted-foreground">{j.customer.phone}</span>
        </span>
      ),
    },
    {
      header: 'Vehicle',
      className: 'hidden @3xl:table-cell',
      cell: (j) => (
        <span className="grid justify-items-start gap-1">
          <RegistrationPlate value={j.vehicle.registrationNumber} />
          <span className="text-xs text-muted-foreground">{vehicleTitle(j.vehicle)}</span>
        </span>
      ),
    },
    { header: 'Created', sortKey: 'createdAt', className: 'hidden @min-[70rem]:table-cell', cell: (j) => formatDate(j.createdAt) },
    { header: 'Mechanic', className: 'hidden @min-[65rem]:table-cell', cell: (j) => j.mechanics.map((m) => m.name).join(', ') || <span className="text-muted-foreground">Unassigned</span> },
    { header: 'Advisor', className: 'hidden @min-[78rem]:table-cell', cell: (j) => j.advisor?.name ?? <span className="text-muted-foreground">—</span> },
    {
      header: 'Delivery due',
      sortKey: 'expectedDeliveryAt',
      className: 'hidden @min-[57rem]:table-cell',
      cell: (j) =>
        j.expectedDeliveryAt ? (
          <span className={cn(isOverdue(j) && 'font-semibold text-destructive')}>{formatDateTime(j.expectedDeliveryAt)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    { header: 'Status', sortKey: 'status', cell: (j) => <JobStatusPill status={j.status} /> },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (j) => (
        <Button asChild size="icon-sm" variant="ghost" className="border border-transparent group-hover/row:border-input">
          <Link to={`/job-cards/${j.id}/print`} aria-label={`Print ${j.jobCardNumber}`}><Printer /></Link>
        </Button>
      ),
    },
  ];

  const mechanicFilter = { key: 'mechanicId', label: 'Mechanic', allLabel: 'All mechanics', options: (mechanics.data ?? []).map((m) => ({ value: m.id, label: m.name })) };
  const statusFilter = { key: 'status', label: 'Status', allLabel: 'All statuses', options: Object.entries(JOB_STATUS).map(([value, s]) => ({ value, label: s.label })) };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        icon={ClipboardList}
        title="Job Cards"
        description="Work orders from vehicle check-in to delivery."
        actions={
          <>
            <ViewToggle
              label="View"
              value={view}
              onChange={(next) => params.set({ view: next === 'board' ? next : undefined, status: undefined, from: undefined, to: undefined })}
              options={[{ value: 'table', label: 'Table', icon: Table2 }, { value: 'board', label: 'Board', icon: Kanban }]}
            />
            {canEdit && <Button asChild><Link to="/job-cards/new"><ClipboardPlus /> Check in vehicle</Link></Button>}
          </>
        }
      />
      <Card className="gap-0 overflow-hidden py-0">
        <ListToolbar
          params={params}
          searchPlaceholder="Search job number, customer or registration"
          dateRange={view === 'table' ? 'Created date' : undefined}
          filters={view === 'table' ? [statusFilter, mechanicFilter] : [mechanicFilter]}
        />
        {view === 'board' ? (
          <JobBoard queryString={request.toString()} />
        ) : (
          <DataTable
            query={query}
            columns={columns}
            params={params}
            noun="job card"
            empty={
              params.hasFilters ? (
                <EmptyState icon={ClipboardList} title="No matching job cards" description="Try a different search, date range or filter." action={<Button size="sm" variant="outline" onClick={params.clear}>Clear filters</Button>} />
              ) : (
                <EmptyState icon={ClipboardPlus} title="No job cards yet" description="Check a vehicle in to open the first job card." action={canEdit && <Button asChild size="sm"><Link to="/job-cards/new">Check in vehicle</Link></Button>} />
              )
            }
          />
        )}
      </Card>
    </div>
  );
}
