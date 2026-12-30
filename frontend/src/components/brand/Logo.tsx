import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn('size-9 shrink-0 text-highlight', className)}>
      <path d="M16 2 28 9v14l-12 7L4 23V9z" fill="var(--primary)" fillOpacity="0.16" stroke="var(--primary)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 21V11l6 6 6-6v10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      <LogoMark />
      <span className="grid gap-0.5">
        <span className="font-display text-lg leading-none font-bold tracking-tight text-foreground">
          Mech<span className="text-highlight">OS</span>
        </span>
        <span className="text-[0.62rem] leading-none font-medium tracking-[0.16em] whitespace-nowrap text-muted-foreground uppercase">Workshop platform</span>
      </span>
    </span>
  );
}
