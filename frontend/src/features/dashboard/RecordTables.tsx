import { CalendarClock, ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppointmentStatusPill } from '@/features/appointments/AppointmentStatusPill';
import { SERVICE_CATEGORY_LABELS, type AppointmentStatus, type ServiceCategory } from '@/features/appointments/types';
import { JobStatusPill } from '@/features/job-cards/JobStatusPill';
import type { JobStatus } from '@/features/job-cards/types';
import { RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { formatDate, formatDateTime } from '@/lib/format';
import { useRecentJobCards, useUpcomingAppointments } from './api';
import { DashboardSection } from './DashboardSection';

interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

function RecordTable<T extends { id: string }>({ columns, rows }: { columns: Column<T>[]; rows: T[] }) {
  return (
    <Table>
      <TableHeader className="[&_tr]:border-t">
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.header} className={column.className}>{column.header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            {columns.map((column) => (
              <TableCell key={column.header} className={column.className}>{column.cell(row)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const recordLink = (to: string, label: string) => (
  <Link to={to} className="font-semibold hover:text-highlight">{label}</Link>
);

export function UpcomingAppointments() {
  return (
    <DashboardSection flush title="Upcoming appointments" link={{ to: '/appointments', label: 'View all' }} query={useUpcomingAppointments()}>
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
              {
                header: 'Appointment',
                cell: (a) => (
                  <span className="grid">
                    {recordLink(`/appointments/${a.id}`, a.number)}
                    <span className="text-xs text-muted-foreground @xl:hidden">{formatDateTime(a.scheduledAt)}</span>
                  </span>
                ),
              },
              { header: 'Customer', cell: (a) => a.customerName },
              { header: 'Registration', className: 'hidden @3xl:table-cell', cell: (a) => <RegistrationPlate value={a.vehicleRegistration} /> },
              { header: 'Date & time', className: 'hidden @xl:table-cell', cell: (a) => formatDateTime(a.scheduledAt) },
              { header: 'Service', className: 'hidden @4xl:table-cell', cell: (a) => SERVICE_CATEGORY_LABELS[a.serviceType as ServiceCategory] ?? a.serviceType },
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
    <DashboardSection flush title="Recent job cards" link={{ to: '/job-cards', label: 'View all' }} query={useRecentJobCards()}>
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
              { header: 'Vehicle', className: 'hidden @xl:table-cell', cell: (j) => j.vehicle },
              { header: 'Mechanic', className: 'hidden @3xl:table-cell', cell: (j) => j.mechanicName ?? <span className="text-muted-foreground">Unassigned</span> },
              { header: 'Status', cell: (j) => <JobStatusPill status={j.status as JobStatus} /> },
              { header: 'Created', className: 'hidden @4xl:table-cell', cell: (j) => formatDate(j.createdAt) },
            ]}
          />
        )
      }
    </DashboardSection>
  );
}
