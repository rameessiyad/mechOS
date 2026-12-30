import { CalendarClock, ClipboardList } from 'lucide-react';
import { Link } from 'react-router';
import { TONE_CLASSES } from '@/components/data/StatusPill';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { Skeleton } from '@/components/ui/skeleton';
import { RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { vehicleTitle } from '@/features/vehicles/types';
import { formatDateTime } from '@/lib/format';
import { groupBy } from '@/lib/group-by';
import { cn } from '@/lib/utils';
import { useJobBoard } from './api';
import { isOverdue, JOB_STATUS, type JobStatus } from './types';

const COLUMNS = (Object.keys(JOB_STATUS) as JobStatus[]).filter((status) => status !== 'COMPLETED' && status !== 'CANCELLED');

export function JobBoard({ queryString }: { queryString: string }) {
  const query = useJobBoard(queryString);
  if (!query.data) {
    return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <div className="p-4"><Skeleton className="h-80" /></div>;
  }
  if (query.data.items.length === 0) {
    return <EmptyState icon={ClipboardList} title="Nothing on the floor" description="Unfinished job cards appear here, grouped by status." />;
  }
  const byStatus = groupBy(query.data.items, (job) => job.status);

  return (
    <div className="flex gap-4 overflow-x-auto p-4">
      {COLUMNS.map((status) => {
        const jobs = byStatus.get(status) ?? [];
        return (
          <section key={status} aria-label={JOB_STATUS[status].label} className="grid w-72 shrink-0 content-start gap-2.5 rounded-xl border bg-muted/60 p-2.5">
            <h2 className="flex items-center gap-2 px-1.5 py-1 font-sans text-sm font-semibold tracking-normal">
              <span className={cn('size-2 rounded-full', TONE_CLASSES[JOB_STATUS[status].tone].dot)} />
              {JOB_STATUS[status].label}
              <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-xs tabular-nums">{jobs.length}</span>
            </h2>
            {jobs.map((job) => (
              <Link key={job.id} to={`/job-cards/${job.id}`} className="grid gap-2 rounded-xl border bg-card p-3.5 shadow-card transition-colors hover:border-primary/60">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">{job.jobCardNumber}</span>
                  <RegistrationPlate value={job.vehicle.registrationNumber} className="text-xs" />
                </span>
                <span className="truncate text-sm font-medium">{job.customer.name}</span>
                <span className="truncate text-xs text-muted-foreground">{vehicleTitle(job.vehicle) || '—'}</span>
                <span className="truncate text-xs text-muted-foreground">{job.mechanics.map((m) => m.name).join(', ') || 'Unassigned'}</span>
                {job.expectedDeliveryAt && (
                  <span className={cn('flex items-center gap-1 text-xs', isOverdue(job) ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                    <CalendarClock className="size-3" /> {formatDateTime(job.expectedDeliveryAt)}
                  </span>
                )}
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );
}
