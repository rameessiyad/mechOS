import { CalendarPlus, CarFront, ClipboardPlus, FilePlus2, ReceiptText, UserPlus, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

// Remove `soon` as each module ships.
const ACTIONS: { label: string; path: string; icon: LucideIcon; soon?: boolean }[] = [
  { label: 'Add Customer', path: '/customers/new', icon: UserPlus },
  { label: 'Register Vehicle', path: '/vehicles/new', icon: CarFront },
  { label: 'Create Appointment', path: '/appointments', icon: CalendarPlus, soon: true },
  { label: 'Create Job Card', path: '/job-cards', icon: ClipboardPlus, soon: true },
  { label: 'Create Estimate', path: '/estimates', icon: FilePlus2, soon: true },
  { label: 'Create Invoice', path: '/invoices', icon: ReceiptText, soon: true },
];

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions">
      <h2 id="quick-actions" className="mb-3 text-sm font-semibold">Quick actions</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {ACTIONS.map(({ label, path, icon: Icon, soon }) => (
          <Link key={label} to={path} className="flex flex-col items-start gap-3 rounded-xl border bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-highlight/50 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-highlight">
              <Icon className="size-5" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-muted-foreground">{soon ? 'Coming soon' : 'Open form'}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
