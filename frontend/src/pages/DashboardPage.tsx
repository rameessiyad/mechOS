import { CalendarClock, CalendarDays, CalendarPlus, Car, ClipboardList, ClipboardPlus, FilePlus2, IndianRupee, UserPlus, Wallet, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { Badge } from '@/components/ui/badge';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrentUser } from '@/features/auth/session';
import { StatCard } from '@/features/dashboard/StatCard';
import { useWorkshop } from '@/features/workshop/api';

const STATS = [
  { label: "Today's appointments", icon: CalendarDays, source: 'Appointments not set up yet' },
  { label: 'Active job cards', icon: ClipboardList, source: 'Job cards not set up yet' },
  { label: 'Vehicles under service', icon: Car, source: 'Vehicles not set up yet' },
  { label: "Today's revenue", icon: IndianRupee, source: 'Invoicing not set up yet' },
  { label: 'Pending payments', icon: Wallet, source: 'Payments not set up yet' },
];

const QUICK_ACTIONS: { label: string; path: string; icon: LucideIcon }[] = [
  { label: 'New job card', path: '/job-cards', icon: ClipboardPlus },
  { label: 'Add customer', path: '/customers', icon: UserPlus },
  { label: 'Book appointment', path: '/appointments', icon: CalendarPlus },
  { label: 'Create estimate', path: '/estimates', icon: FilePlus2 },
];

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

export function DashboardPage() {
  const user = useCurrentUser();
  const workshop = useWorkshop();
  const now = new Date();

  return (
    <div className="grid gap-6">
      <section className="relative overflow-hidden rounded-xl border bg-card p-6 shadow-card sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 bg-blueprint mask-l-from-20%" />
        <div aria-hidden="true" className="absolute -top-24 -right-16 size-64 rounded-full bg-highlight/10 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-medium tracking-[0.18em] text-highlight uppercase">
            {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
            {greeting(now.getHours())}, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {workshop.data ? `${workshop.data.name} · ${workshop.data.city}` : workshop.isError ? 'Workshop details could not be loaded.' : 'Loading workshop…'}
          </p>
        </div>
      </section>

      <section aria-label="Today at a glance" className="grid gap-4 sm:grid-cols-2 sm:*:last:col-span-2 lg:grid-cols-6 lg:*:col-span-2 lg:*:nth-[n+4]:col-span-3">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section aria-labelledby="quick-actions">
        <h2 id="quick-actions" className="mb-3 text-sm font-semibold">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_ACTIONS.map(({ label, path, icon: Icon }) => (
            <Link key={label} to={path} className="flex flex-col items-start gap-3 rounded-xl border bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-highlight/50 sm:flex-row sm:items-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-highlight">
                <Icon className="size-5" />
              </span>
              <span className="grid gap-1">
                <span className="text-sm font-medium">{label}</span>
                <Badge variant="outline" className="text-muted-foreground">Coming soon</Badge>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="shadow-card lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent job cards</CardTitle>
            <CardAction>
              <Link to="/job-cards" className="text-sm text-highlight hover:underline">View all</Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            <EmptyState icon={ClipboardList} title="No job cards to show" description="Recent work will be listed here once job cards are available." />
          </CardContent>
        </Card>
        <Card className="shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming appointments</CardTitle>
            <CardAction>
              <Link to="/appointments" className="text-sm text-highlight hover:underline">View all</Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            <EmptyState icon={CalendarClock} title="No appointments to show" description="Bookings will appear here once scheduling is available." />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
