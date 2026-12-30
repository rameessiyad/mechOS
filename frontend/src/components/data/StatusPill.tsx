import { cn } from '@/lib/utils';

export type Tone = 'neutral' | 'info' | 'active' | 'warning' | 'success' | 'danger';

export const TONE_CLASSES: Record<Tone, { pill: string; dot: string }> = {
  neutral: { pill: 'border-border bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
  info: { pill: 'border-primary/30 bg-primary/10 text-primary', dot: 'bg-primary' },
  active: { pill: 'border-highlight/35 bg-highlight/10 text-highlight', dot: 'bg-highlight' },
  warning: { pill: 'border-warning/35 bg-warning/10 text-warning', dot: 'bg-warning' },
  success: { pill: 'border-success/35 bg-success/10 text-success', dot: 'bg-success' },
  danger: { pill: 'border-destructive/35 bg-destructive/10 text-destructive', dot: 'bg-destructive' },
};

export function StatusPill({ tone, label, className }: { tone: Tone; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', TONE_CLASSES[tone].pill, className)}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', TONE_CLASSES[tone].dot)} />
      {label}
    </span>
  );
}
