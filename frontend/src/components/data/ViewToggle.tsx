import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ViewToggleProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: LucideIcon }[];
  onChange: (value: T) => void;
  className?: string;
}

/** A small segmented control for switching how the same records are shown. */
export function ViewToggle<T extends string>({ label, value, options, onChange, className }: ViewToggleProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex w-fit gap-1 rounded-lg border bg-muted/60 p-1', className)}>
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn('flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground', option === value && 'bg-card text-highlight shadow-xs')}
        >
          {Icon && <Icon className="size-4" />} {text}
        </button>
      ))}
    </div>
  );
}
