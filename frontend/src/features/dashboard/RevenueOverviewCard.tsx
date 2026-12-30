import { useState } from 'react';
import { ViewToggle } from '@/components/data/ViewToggle';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCalendarDate, formatMoney, formatMoneyCompact } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useRevenue } from './api';
import { niceScale } from './chart-scale';
import { DashboardSection } from './DashboardSection';
import type { RevenueOverview, RevenuePoint, RevenueRange } from './types';

const RANGES: { value: RevenueRange; label: string; span: string; current: string }[] = [
  { value: 'daily', label: 'Daily', span: 'Last 14 days', current: 'Today' },
  { value: 'weekly', label: 'Weekly', span: 'Last 8 weeks', current: 'This week' },
  { value: 'monthly', label: 'Monthly', span: 'Last 12 months', current: 'This month' },
];

function axisLabel(point: RevenuePoint, range: RevenueRange) {
  if (range === 'monthly') return formatCalendarDate(point.from, { month: 'short' });
  if (range === 'weekly') return formatCalendarDate(point.from, { day: 'numeric', month: 'short' });
  return formatCalendarDate(point.from, { day: 'numeric' });
}

function periodLabel(point: RevenuePoint, range: RevenueRange) {
  const full = { day: 'numeric', month: 'short', year: 'numeric' } as const;
  if (range === 'daily') return formatCalendarDate(point.from, full);
  if (range === 'monthly') return formatCalendarDate(point.from, { month: 'long', year: 'numeric' });
  return `${formatCalendarDate(point.from, { day: 'numeric', month: 'short' })} – ${formatCalendarDate(point.to, full)}`;
}

function BarChart({ data }: { data: RevenueOverview }) {
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceScale(Math.max(...data.points.map((point) => point.amountPaise)));
  const top = ticks.at(-1)!;
  const count = data.points.length;
  const activePoint = active === null ? undefined : data.points[active];

  return (
    <div className="flex gap-2">
      <div aria-hidden="true" className="relative h-64 w-12 shrink-0 text-[0.7rem] text-muted-foreground tabular-nums">
        {ticks.map((tick) => (
          <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
            {formatMoneyCompact(tick)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-64" onPointerLeave={() => setActive(null)}>
          {ticks.map((tick) => (
            <span key={tick} aria-hidden="true" className={cn('absolute inset-x-0 border-t', tick > 0 && 'border-border/60')} style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-stretch">
            {data.points.map((point, index) => (
              // The whole column is the hit target, not just the bar.
              <button
                key={point.from}
                type="button"
                aria-label={`${periodLabel(point, data.range)}: ${formatMoney(point.amountPaise)}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className={cn('flex min-w-0 flex-1 items-end justify-center rounded-t-md px-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring', active === index && 'bg-accent/50')}
              >
                {point.amountPaise > 0 && (
                  // The latest period is still running, so it is set apart from the finished ones.
                  <span className={cn('w-full max-w-7 rounded-t-[4px]', index === count - 1 ? 'bg-chart-2' : 'bg-chart-1')} style={{ height: `${(point.amountPaise / top) * 100}%`, minHeight: 2 }} />
                )}
              </button>
            ))}
          </div>
          {activePoint && active !== null && (
            <div
              role="tooltip"
              className="pointer-events-none absolute top-0 z-10 rounded-xl border border-input bg-popover px-3.5 py-2.5 text-xs whitespace-nowrap shadow-overlay"
              // Anchored by the same fraction it is offset by, so it never leaves the plot.
              style={{ left: `${((active + 0.5) / count) * 100}%`, transform: `translateX(-${((active + 0.5) / count) * 100}%)` }}
            >
              <p className="font-display text-sm font-semibold">{formatMoney(activePoint.amountPaise)}</p>
              <p className="text-muted-foreground">{periodLabel(activePoint, data.range)}</p>
            </div>
          )}
          {data.totalPaise === 0 && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <p className="rounded-xl border border-input bg-popover px-4 py-2.5 text-center text-sm text-muted-foreground">
                {data.available ? 'No payments received in this period.' : 'No payments yet. The payments module is coming soon.'}
              </p>
            </div>
          )}
        </div>
        <div aria-hidden="true" className="mt-2 flex text-[0.7rem] text-muted-foreground">
          {data.points.map((point, index) => (
            // Thin out labels on small screens, keeping the latest period labelled.
            <span key={point.from} className={cn('min-w-0 flex-1 text-center whitespace-nowrap', (count - 1 - index) % 2 === 1 && 'invisible sm:visible')}>
              {axisLabel(point, data.range)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RevenueOverviewCard({ className }: { className?: string }) {
  const [range, setRange] = useState<RevenueRange>('daily');
  const [asTable, setAsTable] = useState(false);
  const query = useRevenue(range);

  return (
    <DashboardSection
      className={className}
      title="Revenue overview"
      description="Payments received. Estimates and unpaid invoices are not counted."
      query={query}
      action={
        <ViewToggle label="Revenue period" value={range} options={RANGES} onChange={setRange} />
      }
    >
      {(data) => {
        // While the next range loads, `data` is still the previous one.
        const meta = RANGES.find((option) => option.value === data.range)!;
        return (
          <div className={cn('grid gap-6 transition-opacity', query.isPlaceholderData && 'opacity-60')}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <dl className="flex flex-wrap gap-x-10 gap-y-3">
                {[
                  { label: meta.current, value: data.points.at(-1)!.amountPaise, swatch: 'bg-chart-2' },
                  { label: meta.span, value: data.totalPaise, swatch: 'bg-chart-1' },
                ].map((figure) => (
                  <div key={figure.label}>
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><span aria-hidden="true" className={cn('size-2 rounded-[3px]', figure.swatch)} />{figure.label}</dt>
                    <dd className="mt-1 font-display text-2xl font-bold tracking-tight">{formatMoney(figure.value)}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="link" size="sm" className="h-auto p-0 text-highlight" onClick={() => setAsTable((value) => !value)}>
                {asTable ? 'Show chart' : 'Show as table'}
              </Button>
            </div>
            {asTable ? (
              <div className="max-h-72 overflow-auto rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Period</TableHead>
                      <TableHead className="text-right">Received</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.points.map((point) => (
                      <TableRow key={point.from}>
                        <TableCell>{periodLabel(point, data.range)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatMoney(point.amountPaise)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <BarChart key={data.range} data={data} />
            )}
          </div>
        );
      }}
    </DashboardSection>
  );
}
