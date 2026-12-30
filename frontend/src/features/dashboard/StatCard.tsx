import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Sets --tile, which the icon and the corner light share. */
const HUES = {
  blue: '[--tile:var(--primary)]',
  cyan: '[--tile:var(--highlight)]',
  green: '[--tile:var(--success)]',
  amber: '[--tile:var(--warning)]',
};

export interface StatCardProps {
  label: string;
  icon: LucideIcon;
  hue: keyof typeof HUES;
  /** Undefined while loading or when the request failed. */
  value: string | undefined;
  caption: string;
  loading: boolean;
}

export function StatCard({ label, icon: Icon, hue, value, caption, loading }: StatCardProps) {
  const text = value ?? '—';
  return (
    <Card className={cn('@container relative gap-0 overflow-hidden p-4 sm:p-6', HUES[hue])}>
      <span aria-hidden="true" className="absolute -top-16 -right-16 size-44 rounded-full bg-(--tile)/6 dark:bg-(--tile)/14 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <h2 className="font-sans text-sm font-medium tracking-normal text-muted-foreground">{label}</h2>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl icon-tile sm:size-11">
          <Icon className="size-4 sm:size-5" />
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-9 w-20" />
      ) : (
        // Shrinks to fit, so a long amount is never cut or split across lines.
        <p className="relative mt-2 font-display leading-9 font-bold tracking-tight whitespace-nowrap" style={{ fontSize: `min(2.1rem, calc(100cqi / ${Math.max(text.length, 1) * 0.66}))` }}>
          {text}
        </p>
      )}
      <p className="relative mt-2 text-xs text-muted-foreground">{caption}</p>
    </Card>
  );
}
