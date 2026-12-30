import { Check } from 'lucide-react';
import { ErrorState } from '@/components/feedback/States';
import { Skeleton } from '@/components/ui/skeleton';
import { useStaff, type StaffMember } from '@/features/staff/api';
import { initials } from '@/layouts/TopNav';
import { cn } from '@/lib/utils';

interface MechanicPickerProps {
  value: string[];
  onChange: (ids: string[]) => void;
  /** Already assigned, shown even if their account has since been deactivated. */
  assigned?: StaffMember[];
}

export function MechanicPicker({ value, onChange, assigned = [] }: MechanicPickerProps) {
  const query = useStaff('mechanic');
  if (!query.data) {
    return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton className="h-16" />;
  }
  const mechanics = [...query.data, ...assigned.filter((a) => !query.data.some((m) => m.id === a.id))];
  if (mechanics.length === 0) {
    return <p className="text-sm text-muted-foreground">No mechanic accounts yet. The job can stay unassigned.</p>;
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {mechanics.map((mechanic) => {
        const selected = value.includes(mechanic.id);
        return (
          <button
            key={mechanic.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? value.filter((id) => id !== mechanic.id) : [...value, mechanic.id])}
            className={cn('flex items-center gap-3 rounded-xl border border-input bg-field p-3 text-left text-sm transition-colors hover:border-ring/50', selected && 'border-highlight bg-accent ring-1 ring-highlight')}
          >
            <span className={cn('grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold', selected && 'bg-primary text-primary-foreground')}>{initials(mechanic.name)}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{mechanic.name}</span>
            {selected && <Check className="size-4 text-highlight" />}
          </button>
        );
      })}
    </div>
  );
}
