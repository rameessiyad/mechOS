import { CalendarDays, CalendarPlus, ClipboardPlus, List } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { DataTable, type Column } from '@/components/data/DataTable';
import { ListToolbar } from '@/components/data/ListToolbar';
import { ViewToggle } from '@/components/data/ViewToggle';
import { EmptyState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAppointmentList } from '@/features/appointments/api';
import { AppointmentCalendar } from '@/features/appointments/AppointmentCalendar';
import { AppointmentStatusPill } from '@/features/appointments/AppointmentStatusPill';
import { APPOINTMENT_STATUS, formatTime, isOpenAppointment, SERVICE_CATEGORY_LABELS, type Appointment } from '@/features/appointments/types';
import { usePermissions } from '@/features/auth/permissions';
import { RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { toOptions, vehicleTitle } from '@/features/vehicles/types';
import { useListParams } from '@/hooks/use-list-params';
import { formatCalendarDate } from '@/lib/format';

function AppointmentList() {
  const params = useListParams({ sortBy: 'date', sortOrder: 'desc' });
  const query = useAppointmentList(params.queryString);
  const { canEdit } = usePermissions();

  const columns: Column<Appointment>[] = [
    {
      header: 'Booking',
      sortKey: 'appointmentNumber',
      cell: (a) => (
        <span className="grid">
          <Link to={`/appointments/${a.id}`} className="font-semibold hover:text-highlight">{a.appointmentNumber}</Link>
          <span className="text-xs text-muted-foreground @2xl:hidden">
            {formatCalendarDate(a.appointmentDate, { day: 'numeric', month: 'short' })}, {formatTime(a.appointmentTime)}
          </span>
        </span>
      ),
    },
    {
      header: 'Date & time',
      sortKey: 'date',
      className: 'hidden @2xl:table-cell',
      cell: (a) => (
        <span className="grid">
          <span className="font-medium">{formatCalendarDate(a.appointmentDate, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          <span className="text-xs text-muted-foreground">{formatTime(a.appointmentTime)}</span>
        </span>
      ),
    },
    {
      header: 'Customer',
      sortKey: 'customer',
      cell: (a) => (
        <span className="grid">
          <Link to={`/customers/${a.customer.id}`} className="font-medium hover:text-highlight">{a.customer.name}</Link>
          <span className="text-xs text-muted-foreground">{a.customer.phone}</span>
        </span>
      ),
    },
    {
      header: 'Vehicle',
      className: 'hidden @min-[53rem]:table-cell',
      cell: (a) =>
        a.vehicle ? (
          <span className="grid justify-items-start gap-1">
            <RegistrationPlate value={a.vehicle.registrationNumber} />
            <span className="text-xs text-muted-foreground">{vehicleTitle(a.vehicle)}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">Not selected</span>
        ),
    },
    { header: 'Service', className: 'hidden @5xl:table-cell', cell: (a) => SERVICE_CATEGORY_LABELS[a.serviceCategory] },
    { header: 'Advisor', className: 'hidden @min-[69rem]:table-cell', cell: (a) => a.advisor?.name ?? <span className="text-muted-foreground">—</span> },
    { header: 'Status', cell: (a) => <AppointmentStatusPill status={a.status} /> },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (a) =>
        canEdit && isOpenAppointment(a.status) ? (
          <Button asChild size="sm" variant="outline"><Link to={`/job-cards/new?appointmentId=${a.id}`}><ClipboardPlus /> Check in</Link></Button>
        ) : a.jobCard ? (
          <Button asChild size="sm" variant="ghost"><Link to={`/job-cards/${a.jobCard.id}`}>{a.jobCard.jobCardNumber}</Link></Button>
        ) : null,
    },
  ];

  return (
    <>
      <ListToolbar
        params={params}
        searchPlaceholder="Search booking number, customer or registration"
        dateRange="Appointment date"
        filters={[
          { key: 'status', label: 'Status', allLabel: 'All statuses', options: Object.entries(APPOINTMENT_STATUS).map(([value, s]) => ({ value, label: s.label })) },
          { key: 'serviceCategory', label: 'Service category', allLabel: 'All services', options: toOptions(SERVICE_CATEGORY_LABELS) },
        ]}
      />
      <DataTable
        query={query}
        columns={columns}
        params={params}
        noun="appointment"
        empty={
          params.hasFilters ? (
            <EmptyState icon={CalendarDays} title="No matching appointments" description="Try a different search, date range or filter." action={<Button size="sm" variant="outline" onClick={params.clear}>Clear filters</Button>} />
          ) : (
            <EmptyState icon={CalendarPlus} title="No appointments yet" description="Book a customer in to start filling the workshop calendar." action={canEdit && <Button asChild size="sm"><Link to="/appointments/new">Book appointment</Link></Button>} />
          )
        }
      />
    </>
  );
}

export function AppointmentsPage() {
  const [params, setParams] = useSearchParams();
  const { canEdit } = usePermissions();
  const view = params.get('view') === 'calendar' ? 'calendar' : 'list';

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        icon={CalendarDays}
        title="Appointments"
        description="Service bookings and the workshop calendar."
        actions={
          <>
            <ViewToggle
              label="View"
              value={view}
              // Each view has its own parameters, so switching starts it fresh.
              onChange={(next) => setParams(next === 'calendar' ? { view: next } : {}, { replace: true })}
              options={[{ value: 'list', label: 'List', icon: List }, { value: 'calendar', label: 'Calendar', icon: CalendarDays }]}
            />
            {canEdit && <Button asChild><Link to="/appointments/new"><CalendarPlus /> Book appointment</Link></Button>}
          </>
        }
      />
      <Card className="gap-0 overflow-hidden py-0">
        {view === 'calendar' ? <AppointmentCalendar /> : <AppointmentList />}
      </Card>
    </div>
  );
}
