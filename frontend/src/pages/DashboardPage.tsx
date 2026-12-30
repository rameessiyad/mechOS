import { useCurrentUser } from '@/features/auth/session';
import { ActivityFeed } from '@/features/dashboard/ActivityFeed';
import { QuickActions } from '@/features/dashboard/QuickActions';
import { RecentJobCards, UpcomingAppointments } from '@/features/dashboard/RecordTables';
import { RevenueOverviewCard } from '@/features/dashboard/RevenueOverviewCard';
import { SummaryCards } from '@/features/dashboard/SummaryCards';
import { useWorkshop } from '@/features/workshop/api';

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

export function DashboardPage() {
  const user = useCurrentUser();
  const workshop = useWorkshop();
  const now = new Date();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <section className="relative overflow-hidden rounded-xl border bg-card p-6 shadow-card">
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

      <SummaryCards />
      <QuickActions />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RevenueOverviewCard />
        <ActivityFeed />
      </div>

      <UpcomingAppointments />
      <RecentJobCards />
    </div>
  );
}
