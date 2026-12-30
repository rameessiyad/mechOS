import { CalendarPlus, ChevronLeft, ChevronRight, Clock, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { TONE_CLASSES } from '@/components/data/StatusPill';
import { ViewToggle } from '@/components/data/ViewToggle';
import { ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { usePermissions } from '@/features/auth/permissions';
import { toOptions } from '@/features/vehicles/types';
import { formatCalendarDate } from '@/lib/format';
import { groupBy } from '@/lib/group-by';
import { cn } from '@/lib/utils';
import { useCalendar } from './api';
import { AppointmentStatusPill } from './AppointmentStatusPill';
import { APPOINTMENT_STATUS, formatTime, SERVICE_CATEGORY_LABELS, type Appointment } from './types';

type Mode = 'month' | 'week' | 'day';

// Calendar arithmetic is done on YYYY-MM-DD strings in UTC, so no time zone can shift a day.
const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: string, days: number) => {
  const next = parse(date);
  next.setUTCDate(next.getUTCDate() + days);
  return format(next);
};
const addMonths = (date: string, months: number) => {
  const next = parse(`${date.slice(0, 7)}-01`);
  next.setUTCMonth(next.getUTCMonth() + months);
  return format(next);
};
/** Weeks start on Monday. */
const startOfWeek = (date: string) => addDays(date, -((parse(date).getUTCDay() + 6) % 7));
export const localToday = () => new Intl.DateTimeFormat('en-CA').format(new Date());

function range(mode: Mode, date: string): string[] {
  const from = mode === 'day' ? date : startOfWeek(mode === 'month' ? `${date.slice(0, 7)}-01` : date);
  const length = mode === 'day' ? 1 : mode === 'week' ? 7 : 42;
  return Array.from({ length }, (_, index) => addDays(from, index));
}

const heading = (mode: Mode, days: string[], date: string) => {
  if (mode === 'month') return formatCalendarDate(date, { month: 'long', year: 'numeric' });
  if (mode === 'day') return formatCalendarDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `${formatCalendarDate(days[0]!, { day: 'numeric', month: 'short' })} – ${formatCalendarDate(days[6]!, { day: 'numeric', month: 'short', year: 'numeric' })}`;
};

function AgendaCard({ appointment, compact }: { appointment: Appointment; compact?: boolean }) {
  return (
    <Link to={`/appointments/${appointment.id}`} className="group relative grid gap-1.5 overflow-hidden rounded-xl border bg-card p-3 pl-4 transition hover:border-highlight/50 hover:shadow-card">
      <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-1', TONE_CLASSES[APPOINTMENT_STATUS[appointment.status].tone].dot)} />
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold"><Clock className="size-3.5 text-highlight" /> {formatTime(appointment.appointmentTime)}</span>
        <AppointmentStatusPill status={appointment.status} />
      </span>
      <span className="truncate text-sm font-medium group-hover:text-highlight">{appointment.customer.name}</span>
      <span className="truncate font-mono text-xs text-muted-foreground">{appointment.vehicle?.registrationNumber ?? 'Vehicle not selected'}</span>
      {!compact && (
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Wrench className="size-3" /> {SERVICE_CATEGORY_LABELS[appointment.serviceCategory]}</span>
          <span>{appointment.appointmentNumber}</span>
          {appointment.advisor && <span>Advisor: {appointment.advisor.name}</span>}
        </span>
      )}
    </Link>
  );
}

export function AppointmentCalendar() {
  const [params, setParams] = useSearchParams();
  const { canEdit } = usePermissions();
  const mode = (['month', 'week', 'day'] as const).find((m) => m === params.get('mode')) ?? 'month';
  const today = localToday();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date')! : today;
  const days = range(mode, date);

  const set = (changes: Record<string, string | undefined>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );

  const request = new URLSearchParams({ from: days[0]!, to: days.at(-1)! });
  for (const key of ['status', 'serviceCategory']) {
    const value = params.get(key);
    if (value) request.set(key, value);
  }
  const query = useCalendar(request.toString());
  const byDay = groupBy(query.data?.items ?? [], (item) => item.appointmentDate);
  const step = (direction: 1 | -1) => set({ date: mode === 'month' ? addMonths(date, direction) : addDays(date, direction * (mode === 'week' ? 7 : 1)) });

  const filters = [
    { key: 'status', label: 'Status', all: 'All statuses', options: Object.entries(APPOINTMENT_STATUS).map(([value, s]) => ({ value, label: s.label })) },
    { key: 'serviceCategory', label: 'Service category', all: 'All services', options: toOptions(SERVICE_CATEGORY_LABELS) },
  ];

  const dayList = (day: string) => {
    const items = byDay.get(day) ?? [];
    if (items.length === 0) {
      return (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Nothing booked for this day.
          {canEdit && day >= today && (
            <Button asChild size="sm" variant="outline"><Link to={`/appointments/new?date=${day}`}><CalendarPlus /> Book this day</Link></Button>
          )}
        </div>
      );
    }
    return <div className="grid gap-2">{items.map((item) => <AgendaCard key={item.id} appointment={item} />)}</div>;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label={`Previous ${mode}`} onClick={() => step(-1)}><ChevronLeft /></Button>
          <Button variant="outline" onClick={() => set({ date: undefined })}>Today</Button>
          <Button variant="outline" size="icon" aria-label={`Next ${mode}`} onClick={() => step(1)}><ChevronRight /></Button>
        </div>
        <Input type="date" aria-label="Jump to date" className="w-40" value={date} onChange={(event) => set({ date: event.target.value || undefined })} />
        <h2 className="mr-auto px-1 text-base font-semibold" aria-live="polite">{heading(mode, days, date)}</h2>
        {filters.map((filter) => (
          <Select key={filter.key} value={params.get(filter.key) ?? 'all'} onValueChange={(value) => set({ [filter.key]: value === 'all' ? undefined : value })}>
            <SelectTrigger aria-label={filter.label} className="min-w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{filter.all}</SelectItem>
              {filter.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        ))}
        <ViewToggle label="Calendar range" value={mode} onChange={(value) => set({ mode: value })} options={[{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }, { value: 'day', label: 'Day' }]} />
      </div>

      {!query.data ? (
        query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <div className="p-4"><Skeleton className="h-112" /></div>
      ) : mode === 'day' ? (
        <div className="p-4">{dayList(date)}</div>
      ) : mode === 'week' ? (
        <div className="grid gap-px bg-border lg:grid-cols-7">
          {days.map((day) => (
            <section key={day} className="grid min-w-0 content-start gap-2 bg-card p-2 lg:min-h-80">
              <button type="button" onClick={() => set({ date: day, mode: 'day' })} className={cn('flex items-baseline gap-1.5 rounded-md px-1 py-0.5 text-left hover:text-highlight', day === today && 'text-highlight')}>
                <span className="text-xs font-semibold uppercase">{formatCalendarDate(day, { weekday: 'short' })}</span>
                <span className="text-lg font-semibold tabular-nums">{Number(day.slice(8))}</span>
              </button>
              {(byDay.get(day) ?? []).map((item) => <AgendaCard key={item.id} appointment={item} compact />)}
              {!byDay.has(day) && <p className="px-1 text-xs text-muted-foreground">No bookings</p>}
            </section>
          ))}
        </div>
      ) : (
        <div className="grid xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid grid-cols-7 gap-px bg-border">
            {days.slice(0, 7).map((day) => (
              <div key={day} className="bg-muted/50 py-2 text-center text-xs font-semibold text-muted-foreground uppercase">{formatCalendarDate(day, { weekday: 'short' })}</div>
            ))}
            {days.map((day) => {
              const items = byDay.get(day) ?? [];
              const outside = day.slice(0, 7) !== date.slice(0, 7);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={day === date}
                  aria-label={`${formatCalendarDate(day, { day: 'numeric', month: 'long' })}, ${items.length} booking${items.length === 1 ? '' : 's'}`}
                  onClick={() => set({ date: day })}
                  className={cn('flex min-h-16 min-w-0 flex-col gap-1 bg-card p-1.5 text-left transition-colors hover:bg-accent/60 sm:min-h-28', outside && 'bg-muted/30 text-muted-foreground', day === date && 'bg-accent ring-2 ring-highlight ring-inset')}
                >
                  <span className={cn('grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums', day === today && 'bg-primary text-primary-foreground')}>{Number(day.slice(8))}</span>
                  <span className="hidden gap-1 sm:grid">
                    {items.slice(0, 3).map((item) => (
                      <span key={item.id} className={cn('truncate rounded border px-1.5 py-0.5 text-[11px] font-medium', TONE_CLASSES[APPOINTMENT_STATUS[item.status].tone].pill)}>
                        {item.appointmentTime} {item.customer.name}
                      </span>
                    ))}
                    {items.length > 3 && <span className="px-1 text-[11px] text-muted-foreground">+{items.length - 3} more</span>}
                  </span>
                  {items.length > 0 && (
                    <span className="flex flex-wrap gap-0.5 sm:hidden">
                      {items.slice(0, 4).map((item) => <span key={item.id} className={cn('size-1.5 rounded-full', TONE_CLASSES[APPOINTMENT_STATUS[item.status].tone].dot)} />)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <aside aria-label="Selected day" className="content-start border-t p-4 xl:border-t-0 xl:border-l">
            <h3 className="mb-3 text-sm font-semibold">{formatCalendarDate(date, { weekday: 'long', day: 'numeric', month: 'short' })}</h3>
            {dayList(date)}
          </aside>
        </div>
      )}
    </div>
  );
}
