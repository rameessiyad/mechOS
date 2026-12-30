import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  label: string;
  icon: LucideIcon;
  /** Undefined while loading or when the request failed. */
  value: string | undefined;
  caption: string;
  loading: boolean;
}

export function StatCard({ label, icon: Icon, value, caption, loading }: StatCardProps) {
  return (
    <Card className="group relative gap-0 overflow-hidden p-5 shadow-card transition-colors hover:border-highlight/40">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-highlight/60 to-transparent opacity-40 transition-opacity group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-sans text-sm font-medium tracking-normal text-muted-foreground">{label}</h2>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-highlight">
          <Icon className="size-4" />
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-9 w-20" />
      ) : (
        <p className="mt-2 truncate font-display text-3xl font-semibold">{value ?? '—'}</p>
      )}
      <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
    </Card>
  );
}
