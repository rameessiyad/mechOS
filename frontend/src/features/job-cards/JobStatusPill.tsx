import { StatusPill } from '@/components/data/StatusPill';
import { JOB_STATUS, type JobStatus } from './types';

export function JobStatusPill({ status, className }: { status: JobStatus; className?: string }) {
  return <StatusPill {...JOB_STATUS[status]} className={className} />;
}
