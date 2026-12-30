import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn('size-8 shrink-0 text-highlight', className)}>
      <path d="M16 2 28 9v14l-12 7L4 23V9z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 21V11l6 6 6-6v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight text-foreground">
        Mech<span className="text-highlight">OS</span>
      </span>
    </span>
  );
}
