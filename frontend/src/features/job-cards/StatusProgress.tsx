import { Check } from 'lucide-react';
import { StatusPill, TONE_CLASSES } from '@/components/data/StatusPill';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { JOB_STATUS, type JobCard, type JobStatus } from './types';

const STAGES: JobStatus[] = ['OPEN', 'INSPECTION', 'WAITING_FOR_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'QUALITY_CHECK', 'READY_FOR_DELIVERY', 'COMPLETED'];

/** Where the job is in the workflow. A held or cancelled job shows the stage it left. */
export function StatusProgress({ job }: { job: JobCard }) {
  const paused = job.status === 'ON_HOLD' || job.status === 'CANCELLED';
  const left = paused ? job.statusHistory.findLast((entry) => entry.newStatus === job.status)?.previousStatus : job.status;
  const current = STAGES.indexOf(left === 'ON_HOLD' || !left ? 'OPEN' : left);

  return (
    <ol aria-label="Job progress" className="flex overflow-x-auto pb-1">
      {STAGES.map((stage, index) => {
        const done = index < current || job.status === 'COMPLETED';
        const active = index === current && !done;
        return (
          <li key={stage} aria-current={active ? 'step' : undefined} className="relative grid min-w-24 flex-1 justify-items-center gap-2 px-1 text-center">
            {index > 0 && <span aria-hidden="true" className={cn('absolute top-4 right-[calc(50%+1.25rem)] left-[calc(-50%+1.25rem)] h-0.5 -translate-y-1/2 rounded-full', index <= current ? 'bg-primary' : 'bg-border')} />}
            <span
              className={cn(
                'relative grid size-8 place-items-center rounded-full border-2 border-input bg-card text-xs font-semibold text-muted-foreground',
                done && 'border-action bg-action text-action-foreground',
                active && !paused && 'border-highlight text-highlight ring-4 ring-highlight/15',
                active && job.status === 'ON_HOLD' && 'border-warning text-warning ring-4 ring-warning/20',
                active && job.status === 'CANCELLED' && 'border-destructive text-destructive',
              )}
            >
              {done ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span className={cn('text-xs text-muted-foreground', active && 'font-semibold text-foreground')}>{JOB_STATUS[stage].label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusHistory({ history }: { history: JobCard['statusHistory'] }) {
  return (
    <ol className="grid">
      {[...history].reverse().map((entry, index) => (
        <li key={entry.id} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
          {index < history.length - 1 && <span aria-hidden="true" className="absolute top-4 bottom-0 left-[5px] w-px bg-border" />}
          <span aria-hidden="true" className={cn('relative mt-1.5 size-3 rounded-full ring-4 ring-card', TONE_CLASSES[JOB_STATUS[entry.newStatus].tone].dot)} />
          <div className="grid gap-1">
            <div className="flex flex-wrap items-center gap-2">
              {entry.previousStatus ? (
                <>
                  <span className="text-xs text-muted-foreground">{JOB_STATUS[entry.previousStatus].label} →</span>
                  <StatusPill {...JOB_STATUS[entry.newStatus]} />
                </>
              ) : (
                <span className="text-sm font-medium">Job card opened</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{entry.changedBy.name} · {formatDateTime(entry.createdAt)}</p>
            {entry.remarks && <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm">{entry.remarks}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
