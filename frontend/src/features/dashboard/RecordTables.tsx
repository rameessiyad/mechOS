import { CalendarClock, ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppointmentStatusPill } from '@/features/appointments/AppointmentStatusPill';
import { SERVICE_CATEGORY_LABELS, type AppointmentStatus, type ServiceCategory } from '@/features/appointments/types';
import { JobStatusPill } from '@/features/job-cards/JobStatusPill';
import type { JobStatus } from '@/features/job-cards/types';
import { formatDate, formatDateTime } from '@/lib/format';
import { useRecentJobCards, useUpcomingAppointments } from './api';
import { DashboardSection } from './DashboardSection';

interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
}

/** The table scrolls sideways inside its card on narrow screens. */
function RecordTable<T extends { id: string }>({ columns, rows }: { columns: Column<T>[]; rows: T[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.header}>{column.header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            {columns.map((column) => (
              <TableCell key={column.header}>{column.cell(row)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const recordLink = (to: string, label: string) => (
  <Link to={to} className="font-medium hover:text-highlight">{label}</Link>
);

export function UpcomingAppointments() {
  return (
    <DashboardSection title="Upcoming appointments" link={{ to: '/appointments', label: 'View all' }} query={useUpcomingAppointments()}>
      {({ available, items }) =>
        items.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description={available ? 'New bookings will appear here.' : 'Upcoming bookings are not available right now.'}
          />
        ) : (
          <RecordTable
            rows={items}
            columns={[
              { header: 'Appointment', cell: (a) => recordLink(`/appointments/${a.id}`, a.number) },
              { header: 'Customer', cell: (a) => a.customerName },
              { header: 'Registration', cell: (a) => a.vehicleRegistration },
              { header: 'Date & time', cell: (a) => formatDateTime(a.scheduledAt) },
              { header: 'Service', cell: (a) => SERVICE_CATEGORY_LABELS[a.serviceType as ServiceCategory] ?? a.serviceType },
              { header: 'Status', cell: (a) => <AppointmentStatusPill status={a.status as AppointmentStatus} /> },
            ]}
          />
        )
      }
    </DashboardSection>
  );
}

export function RecentJobCards() {
  return (
    <DashboardSection title="Recent job cards" link={{ to: '/job-cards', label: 'View all' }} query={useRecentJobCards()}>
      {({ available, items }) =>
        items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No job cards to show"
            description={available ? 'New job cards will appear here.' : 'Recent job cards are not available right now.'}
          />
        ) : (
          <RecordTable
            rows={items}
            columns={[
              { header: 'Job card', cell: (j) => recordLink(`/job-cards/${j.id}`, j.number) },
              { header: 'Customer', cell: (j) => j.customerName },
              { header: 'Vehicle', cell: (j) => j.vehicle },
              { header: 'Mechanic', cell: (j) => j.mechanicName ?? <span className="text-muted-foreground">Unassigned</span> },
              { header: 'Status', cell: (j) => <JobStatusPill status={j.status as JobStatus} /> },
              { header: 'Created', cell: (j) => formatDate(j.createdAt) },
            ]}
          />
        )
      }
    </DashboardSection>
  );
}
