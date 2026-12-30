import { Bike, Car, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/features/theme/ThemeToggle';

/** Tachometer arc: the one decorative flourish of the sign-in screens. */
function Dial() {
  const ticks = Array.from({ length: 41 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="absolute -right-28 -bottom-28 size-[30rem] text-highlight">
      <circle cx="200" cy="200" r="150" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <circle cx="200" cy="200" r="104" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 7" />
      {ticks.map((i) => (
        <line
          key={i}
          x1="200"
          y1="18"
          x2="200"
          y2={i % 5 === 0 ? 40 : 30}
          stroke="currentColor"
          strokeWidth={i % 5 === 0 ? 2.5 : 1}
          strokeOpacity={i > 32 ? 0.75 : 0.3}
          transform={`rotate(${-135 + i * 6.75} 200 200)`}
        />
      ))}
    </svg>
  );
}

const HIGHLIGHTS = [
  { icon: Car, text: 'Built for car workshops' },
  { icon: Bike, text: 'Equally at home with two-wheelers' },
  { icon: Wrench, text: 'From check-in to delivery, in one place' },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden border-r bg-sidebar bg-blueprint p-10 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="relative z-10 max-w-md">
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-highlight uppercase">Workshop management</p>
          <h2 className="text-3xl leading-tight font-semibold">Run your workshop like a well-tuned engine.</h2>
          <ul className="mt-8 grid gap-3">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="grid size-9 place-items-center rounded-lg border bg-card text-highlight">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-muted-foreground">MechOS</p>
        <Dial />
      </aside>

      <main className="relative flex flex-col">
        <div className="flex items-center justify-between p-4">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12">{children}</div>
      </main>
    </div>
  );
}
