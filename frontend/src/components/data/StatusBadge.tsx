import { cn } from '@/lib/utils';

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', active ? 'border-success/30 bg-success/10 text-success' : 'border-border bg-muted text-muted-foreground')}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
