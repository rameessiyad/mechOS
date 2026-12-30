import { cn } from '@/lib/utils';

export type Tone = 'neutral' | 'info' | 'active' | 'warning' | 'success' | 'danger';

export const TONE_CLASSES: Record<Tone, { pill: string; dot: string }> = {
  neutral: { pill: 'border-input bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
  info: { pill: 'border-info/30 bg-info/10 text-info', dot: 'bg-info' },
  active: { pill: 'border-highlight/30 bg-highlight/10 text-highlight', dot: 'bg-highlight' },
  warning: { pill: 'border-warning/30 bg-warning/10 text-warning', dot: 'bg-warning' },
  success: { pill: 'border-success/30 bg-success/10 text-success', dot: 'bg-success' },
  danger: { pill: 'border-destructive/30 bg-destructive/10 text-destructive', dot: 'bg-destructive' },
};

export function StatusPill({ tone, label, className }: { tone: Tone; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap', TONE_CLASSES[tone].pill, className)}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', TONE_CLASSES[tone].dot)} />
      {label}
    </span>
  );
}
