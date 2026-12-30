import type { DailyReceipts, RevenuePoint, RevenueRange } from './dashboard.types.js';

const PERIOD_COUNT: Record<RevenueRange, number> = { daily: 14, weekly: 8, monthly: 12 };

/** The calendar date (YYYY-MM-DD) it currently is in the given time zone. */
export function localDate(instant: Date, timeZone: string): string {
  // The en-CA locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);
}

// Calendar arithmetic is done in UTC so that no daylight-saving shift can move a date.
const utc = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day));
const iso = (date: Date) => date.toISOString().slice(0, 10);

/** Consecutive periods ending with the one that contains `today`. Weeks start on Monday. */
export function buildPeriods(range: RevenueRange, today: string): RevenuePoint[] {
  const [year, month, day] = today.split('-').map(Number) as [number, number, number];
  const count = PERIOD_COUNT[range];
  const mondayOffset = (utc(year, month - 1, day).getUTCDay() + 6) % 7;

  return Array.from({ length: count }, (_, index) => {
    const back = count - 1 - index;
    let from: Date;
    let to: Date;
    if (range === 'daily') {
      from = to = utc(year, month - 1, day - back);
    } else if (range === 'weekly') {
      from = utc(year, month - 1, day - mondayOffset - back * 7);
      to = utc(year, month - 1, day - mondayOffset - back * 7 + 6);
    } else {
      from = utc(year, month - 1 - back, 1);
      to = utc(year, month - back, 0);
    }
    return { from: iso(from), to: iso(to), amountPaise: 0 };
  });
}

export function sumIntoPeriods(periods: RevenuePoint[], days: DailyReceipts[]): RevenuePoint[] {
  return periods.map((period) => ({
    ...period,
    amountPaise: days
      .filter((day) => day.date >= period.from && day.date <= period.to)
      .reduce((total, day) => total + day.amountPaise, 0),
  }));
}
