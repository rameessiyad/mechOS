import { ArrowUpRight, CalendarPlus, CarFront, ClipboardPlus, FilePlus2, ReceiptText, UserPlus, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

// Remove `soon` as each module ships.
const ACTIONS: { label: string; path: string; icon: LucideIcon; soon?: boolean }[] = [
  { label: 'Check In Vehicle', path: '/job-cards/new', icon: ClipboardPlus },
  { label: 'Create Appointment', path: '/appointments/new', icon: CalendarPlus },
  { label: 'Add Customer', path: '/customers/new', icon: UserPlus },
  { label: 'Register Vehicle', path: '/vehicles/new', icon: CarFront },
  { label: 'Create Estimate', path: '/estimates', icon: FilePlus2, soon: true },
  { label: 'Create Invoice', path: '/invoices', icon: ReceiptText, soon: true },
];

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions">
      <h2 id="quick-actions" className="mb-3 text-base font-semibold">Quick actions</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {ACTIONS.map(({ label, path, icon: Icon, soon }) => (
          <Link
            key={label}
            to={path}
            className={cn(
              'group flex min-w-0 items-center gap-3 rounded-xl border p-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
              soon ? 'border-dashed text-muted-foreground hover:bg-accent/50' : 'surface hover:border-primary/60 hover:bg-accent',
            )}
          >
            <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', soon ? 'bg-muted' : 'icon-tile')}>
              <Icon className="size-[1.1rem]" />
            </span>
            <span className="grid min-w-0 flex-1">
              <span className="text-sm leading-snug font-semibold">{label}</span>
              {soon && <span className="text-xs">Coming soon</span>}
            </span>
            {!soon && <ArrowUpRight aria-hidden="true" className="hidden size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-highlight xl:block" />}
          </Link>
        ))}
      </div>
    </section>
  );
}
