import { CalendarDays, Car, CircleCheckBig, ClipboardList, IndianRupee, Wallet, type LucideIcon } from 'lucide-react';
import { Alert } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/api-client';
import { formatMoney } from '@/lib/format';
import { useSummary } from './api';
import { StatCard, type StatCardProps } from './StatCard';
import type { DashboardSummary, Metric } from './types';

interface CardDefinition {
  label: string;
  icon: LucideIcon;
  hue: StatCardProps['hue'];
  metric: (summary: DashboardSummary) => Metric;
  money?: boolean;
  unavailable: string;
  caption: (summary: DashboardSummary) => string;
}

const CARDS: CardDefinition[] = [
  { label: "Today's appointments", icon: CalendarDays, hue: 'blue', metric: (s) => s.todaysAppointments, unavailable: 'Not available', caption: () => 'Booked for today' },
  { label: 'Active job cards', icon: ClipboardList, hue: 'cyan', metric: (s) => s.activeJobCards, unavailable: 'Not available', caption: () => 'Not yet completed or cancelled' },
  { label: 'Vehicles under service', icon: Car, hue: 'blue', metric: (s) => s.vehiclesUnderService, unavailable: 'Not available', caption: () => 'Currently in the workshop' },
  { label: "Today's revenue", icon: IndianRupee, hue: 'cyan', metric: (s) => s.todaysRevenuePaise, money: true, unavailable: 'Payments module coming soon', caption: () => 'Payments received today' },
  {
    label: 'Pending payments',
    icon: Wallet,
    hue: 'amber',
    metric: (s) => s.pendingPaymentsPaise,
    money: true,
    unavailable: 'Invoicing module coming soon',
    caption: (s) => `Across ${s.pendingPaymentsPaise.invoiceCount} unpaid invoice${s.pendingPaymentsPaise.invoiceCount === 1 ? '' : 's'}`,
  },
  { label: 'Completed jobs', icon: CircleCheckBig, hue: 'green', metric: (s) => s.completedJobsThisMonth, unavailable: 'Not available', caption: () => 'Finished this month' },
];

export function SummaryCards() {
  const summary = useSummary();
  const data = summary.data;

  return (
    <section aria-label="Today at a glance" className="grid gap-4">
      {summary.isError && (
        <Alert tone="error">
          {getErrorMessage(summary.error)}{' '}
          <Button variant="link" size="sm" className="h-auto p-0 align-baseline" onClick={() => void summary.refetch()}>
            Try again
          </Button>
        </Alert>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {CARDS.map((card) => {
          const metric = data && card.metric(data);
          return (
            <StatCard
              key={card.label}
              label={card.label}
              icon={card.icon}
              hue={card.hue}
              loading={summary.isPending}
              value={metric && (card.money ? formatMoney(metric.value) : String(metric.value))}
              caption={!data || !metric ? 'Not loaded' : metric.available ? card.caption(data) : card.unavailable}
            />
          );
        })}
      </div>
    </section>
  );
}
