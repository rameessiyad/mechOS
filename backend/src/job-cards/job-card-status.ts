import type { JobCardStatus } from '../generated/prisma/enums.js';

const NEXT: Record<Exclude<JobCardStatus, 'ON_HOLD'>, JobCardStatus[]> = {
  OPEN: ['INSPECTION', 'ON_HOLD', 'CANCELLED'],
  INSPECTION: ['WAITING_FOR_APPROVAL', 'APPROVED', 'ON_HOLD', 'CANCELLED'],
  WAITING_FOR_APPROVAL: ['APPROVED', 'ON_HOLD', 'CANCELLED'],
  APPROVED: ['IN_PROGRESS', 'ON_HOLD', 'CANCELLED'],
  IN_PROGRESS: ['QUALITY_CHECK', 'WAITING_FOR_APPROVAL', 'ON_HOLD', 'CANCELLED'],
  QUALITY_CHECK: ['READY_FOR_DELIVERY', 'IN_PROGRESS', 'ON_HOLD'],
  READY_FOR_DELIVERY: ['COMPLETED', 'IN_PROGRESS'],
  COMPLETED: [],
  CANCELLED: [],
};

export const CLOSED_STATUSES: JobCardStatus[] = ['COMPLETED', 'CANCELLED'];

export const isClosed = (status: JobCardStatus) => CLOSED_STATUSES.includes(status);

/** A job on hold resumes only where it left off, so holding cannot be used to skip a step. */
export function allowedTransitions(
  status: JobCardStatus,
  heldFrom: JobCardStatus | null | undefined,
): JobCardStatus[] {
  if (status === 'ON_HOLD') return [heldFrom ?? 'INSPECTION', 'CANCELLED'];
  return NEXT[status];
}
