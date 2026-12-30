import { cn } from '@/lib/utils';

const TICKS = Array.from({ length: 41 }, (_, i) => i);

/** Tachometer arc: the brand's one decorative flourish. It shows no data. */
export function Dial({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className={cn('pointer-events-none absolute text-primary', className)}>
      <circle cx="200" cy="200" r="150" fill="none" stroke="currentColor" strokeOpacity="0.22" />
      <circle cx="200" cy="200" r="104" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeDasharray="3 7" />
      {TICKS.map((i) => (
        <line
          key={i}
          x1="200"
          y1="18"
          x2="200"
          y2={i % 5 === 0 ? 40 : 30}
          stroke={i > 28 ? 'var(--highlight)' : 'currentColor'}
          strokeWidth={i % 5 === 0 ? 2.5 : 1}
          strokeOpacity={i > 28 ? 0.8 : 0.4}
          transform={`rotate(${-135 + i * 6.75} 200 200)`}
        />
      ))}
    </svg>
  );
}
