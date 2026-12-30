import { CalendarClock, ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/feedback/States';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatDateTime, formatStatus } from '@/lib/format';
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
            <TableHead key={column.header} className="text-xs text-muted-foreground uppercase">{column.header}</TableHead>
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

const status = (value: string) => <Badge variant="outline">{formatStatus(value)}</Badge>;

export function UpcomingAppointments() {
  return (
    <DashboardSection title="Upcoming appointments" link={{ to: '/appointments', label: 'View all' }} query={useUpcomingAppointments()}>
      {({ available, items }) =>
        items.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description={available ? 'New bookings will appear here.' : 'Bookings will appear here once the appointments module is available.'}
          />
        ) : (
          <RecordTable
            rows={items}
            columns={[
              { header: 'Appointment', cell: (a) => <span className="font-medium">{a.number}</span> },
              { header: 'Customer', cell: (a) => a.customerName },
              { header: 'Registration', cell: (a) => a.vehicleRegistration },
              { header: 'Date & time', cell: (a) => formatDateTime(a.scheduledAt) },
              { header: 'Service', cell: (a) => a.serviceType },
              { header: 'Status', cell: (a) => status(a.status) },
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
            description={available ? 'New job cards will appear here.' : 'Recent work will be listed here once the job cards module is available.'}
          />
        ) : (
          <RecordTable
            rows={items}
            columns={[
              { header: 'Job card', cell: (j) => <span className="font-medium">{j.number}</span> },
              { header: 'Customer', cell: (j) => j.customerName },
              { header: 'Vehicle', cell: (j) => j.vehicle },
              { header: 'Mechanic', cell: (j) => j.mechanicName ?? <span className="text-muted-foreground">Unassigned</span> },
              { header: 'Status', cell: (j) => status(j.status) },
              { header: 'Created', cell: (j) => formatDate(j.createdAt) },
            ]}
          />
        )
      }
    </DashboardSection>
  );
}
