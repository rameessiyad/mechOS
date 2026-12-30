import { Building2 } from 'lucide-react';
import { Dial } from '@/components/brand/Dial';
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
      <section className="relative overflow-hidden rounded-2xl border surface p-6 shadow-card sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-transparent via-primary/5 to-primary/18" />
        <div aria-hidden="true" className="absolute inset-0 bg-blueprint mask-l-from-20%" />
        <Dial className="right-6 -bottom-40 size-80 max-lg:hidden" />
        <div className="relative">
          <p className="text-sm font-medium text-highlight">
            {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {greeting(now.getHours())}, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 aria-hidden="true" className="size-4 text-highlight" />
            {workshop.data ? `${workshop.data.name} · ${workshop.data.city}` : workshop.isError ? 'Workshop details could not be loaded.' : 'Loading workshop…'}
          </p>
        </div>
      </section>

      <SummaryCards />
      <QuickActions />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RevenueOverviewCard />
        <ActivityFeed />
      </div>

      <UpcomingAppointments />
      <RecentJobCards />
    </div>
  );
}
