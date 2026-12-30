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
    <div role="group" aria-label={label} className={cn('flex w-fit gap-1 rounded-xl border bg-muted p-1', className)}>
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring', option === value && 'bg-accent text-highlight shadow-neon')}
        >
          {Icon && <Icon className="size-4" />} {text}
        </button>
      ))}
    </div>
  );
}
