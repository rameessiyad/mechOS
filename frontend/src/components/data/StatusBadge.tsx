import { StatusPill } from './StatusPill';

export function StatusBadge({ active }: { active: boolean }) {
  return <StatusPill tone={active ? 'success' : 'neutral'} label={active ? 'Active' : 'Inactive'} />;
}
