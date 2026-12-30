import { useState } from 'react';
import { TONE_CLASSES } from '@/components/data/StatusPill';
import { Spinner } from '@/components/feedback/States';
import { TextareaField } from '@/components/forms/TextareaField';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useJobCardChange } from './api';
import { JOB_STATUS, type JobCard, type JobStatus } from './types';

const CONSEQUENCES: Partial<Record<JobStatus, string>> = {
  COMPLETED: 'The job card is closed and locked. It cannot be reopened. Completing does not raise an invoice or record a payment.',
  CANCELLED: 'The job card is closed and locked. It cannot be reopened, and its booking is cancelled too.',
};

/** Mounted only while open, so it starts fresh each time. */
export function StatusDialog({ job, initial, onClose }: { job: JobCard; initial: JobStatus; onClose: () => void }) {
  const change = useJobCardChange(job.id);
  const [status, setStatus] = useState(initial);
  const [remarks, setRemarks] = useState('');
  const warning = CONSEQUENCES[status];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update status</DialogTitle>
          <DialogDescription>{job.jobCardNumber} is currently {JOB_STATUS[job.status].label.toLowerCase()}.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="New status" className="grid grid-cols-2 gap-2">
          {job.allowedTransitions.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === status}
              onClick={() => setStatus(option)}
              className={cn('flex items-center gap-2 rounded-lg border border-input bg-field px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-ring/50', option === status && 'border-highlight bg-accent ring-1 ring-highlight')}
            >
              <span className={cn('size-2 shrink-0 rounded-full', TONE_CLASSES[JOB_STATUS[option].tone].dot)} />
              {JOB_STATUS[option].label}
            </button>
          ))}
        </div>
        <TextareaField label="Remarks (optional)" maxLength={500} value={remarks} onChange={(event) => setRemarks(event.target.value)} />
        {warning && <p className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">{warning}</p>}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Keep current status</Button>
          <Button
            variant={status === 'CANCELLED' ? 'destructive' : 'default'}
            disabled={change.isPending}
            onClick={() => change.mutate({ path: '/status', method: 'PATCH', body: { status, remarks }, message: `Status set to ${JOB_STATUS[status].label.toLowerCase()}.` }, { onSettled: onClose })}
          >
            {change.isPending && <Spinner />}
            {status === 'CANCELLED' ? 'Cancel job card' : status === 'COMPLETED' ? 'Complete job' : 'Update status'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
