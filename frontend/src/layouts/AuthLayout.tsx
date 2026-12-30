import { Bike, Car, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dial } from '@/components/brand/Dial';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/features/theme/ThemeToggle';

const HIGHLIGHTS = [
  { icon: Car, text: 'Built for car workshops' },
  { icon: Bike, text: 'Equally at home with two-wheelers' },
  { icon: Wrench, text: 'From check-in to delivery, in one place' },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-page lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden border-r bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute inset-0 bg-blueprint mask-b-from-20%" />
        <div aria-hidden="true" className="absolute -right-40 -bottom-40 size-[34rem] rounded-full bg-primary/15 blur-3xl" />
        <Dial className="-right-8 -bottom-52 size-[30rem]" />
        <Logo className="relative" />
        <div className="relative max-w-md">
          <h2 className="text-4xl leading-[1.15] font-semibold text-balance">Run your workshop like a well-tuned engine.</h2>
          <ul className="mt-10 grid gap-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3.5 text-sm font-medium">
                <span className="grid size-10 place-items-center rounded-xl icon-tile">
                  <Icon className="size-[1.1rem]" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <span />
      </aside>

      <main className="relative flex flex-col">
        <div className="flex items-center justify-between p-4 sm:px-6">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6">{children}</div>
      </main>
    </div>
  );
}

/** The panel the sign-in and setup forms sit in. */
export function AuthPanel({ title, description, wide, children }: { title: string; description: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`w-full rounded-2xl border surface p-6 shadow-overlay sm:p-8 ${wide ? 'max-w-xl' : 'max-w-md'}`}>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      {children}
    </div>
  );
}
