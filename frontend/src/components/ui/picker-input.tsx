import { CalendarDays, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Clock } from 'lucide-react';
import { useRef, useState, type ComponentProps, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { addDays, addMonths, localToday, monthGrid } from '@/lib/calendar-date';
import { formatCalendarDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export type PickerType = 'date' | 'time' | 'datetime-local';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Used when a day is picked before any time. */
const DEFAULT_TIME = '10:00';
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const timeLabel = (time: string) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

/** Sets the value the way typing would, so React and React Hook Form both see the change. */
function typeInto(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function Calendar({ value, min, max, onPick }: { value: string; min?: string; max?: string; onPick: (day: string) => void }) {
  const today = localToday();
  // The day the arrow keys start from; the month shown is always its month.
  const [cursor, setCursor] = useState(value || (min && min > today ? min : today));
  const grid = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const next =
      event.key in KEY_STEPS ? addDays(cursor, KEY_STEPS[event.key]!)
      : event.key === 'PageUp' ? addMonths(cursor, -1)
      : event.key === 'PageDown' ? addMonths(cursor, 1)
      : null;
    if (!next) return;
    event.preventDefault();
    setCursor(next);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus());
  };

  const days = monthGrid(cursor);
  const move = [
    { label: 'Previous year', icon: ChevronsLeft, months: -12 },
    { label: 'Previous month', icon: ChevronLeft, months: -1 },
    { label: 'Next month', icon: ChevronRight, months: 1 },
    { label: 'Next year', icon: ChevronsRight, months: 12 },
  ].map(({ label, icon: Icon, months }) => (
    <Button key={label} type="button" variant="ghost" size="icon-sm" aria-label={label} onClick={() => setCursor(addMonths(cursor, months))}>
      <Icon />
    </Button>
  ));

  return (
    <div className="w-66">
      <div className="mb-2 flex items-center">
        {move.slice(0, 2)}
        <p aria-live="polite" className="flex-1 text-center font-display text-sm font-semibold">
          {formatCalendarDate(cursor, { month: 'long', year: 'numeric' })}
        </p>
        {move.slice(2)}
      </div>
      <div ref={grid} role="group" aria-label="Days" className="grid grid-cols-7 gap-0.5" onKeyDown={onKeyDown}>
        {days.slice(0, 7).map((day) => (
          <span key={day} aria-hidden="true" className="grid h-7 place-items-center text-[0.7rem] font-semibold text-muted-foreground">
            {formatCalendarDate(day, { weekday: 'narrow' })}
          </span>
        ))}
        {days.map((day) => (
          <button
            key={day}
            type="button"
            data-day={day}
            data-picker-start={day === cursor || undefined}
            tabIndex={day === cursor ? 0 : -1}
            aria-label={formatCalendarDate(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            aria-pressed={day === value}
            aria-current={day === today ? 'date' : undefined}
            aria-disabled={(min && day < min) || (max && day > max) ? true : undefined}
            onClick={() => {
              if (!(min && day < min) && !(max && day > max)) onPick(day);
            }}
            className={cn(
              'grid h-9 place-items-center rounded-lg text-sm tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-35',
              day.slice(0, 7) !== cursor.slice(0, 7) && 'text-muted-foreground/70',
              day === today && 'font-semibold text-highlight ring-1 ring-highlight/50 ring-inset',
              day === value && 'bg-action font-semibold text-action-foreground hover:bg-action-hover',
            )}
          >
            {Number(day.slice(8))}
          </button>
        ))}
      </div>
    </div>
  );
}

function TimeList({ value, onPick, className }: { value: string; onPick: (time: string) => void; className?: string }) {
  // A time off the half hour starts the list at the slot before it.
  const start = TIMES.findLast((time) => time <= (value || '09:00'))!;
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const next = event.key === 'ArrowDown' ? 'nextElementSibling' : 'previousElementSibling';
    (document.activeElement?.[next] as HTMLElement | null)?.focus();
  };
  return (
    <div
      role="group"
      aria-label="Times"
      onKeyDown={onKeyDown}
      ref={(list) => {
        const first = list?.querySelector<HTMLElement>('[data-time-start]');
        if (list && first) list.scrollTop = first.offsetTop;
      }}
      className={cn('relative grid content-start gap-0.5 overflow-y-auto pr-1', className)}
    >
      {TIMES.map((time) => (
        <button
          key={time}
          type="button"
          data-time-start={time === start || undefined}
          data-picker-start={time === start || undefined}
          tabIndex={time === start ? 0 : -1}
          aria-pressed={time === value}
          onClick={() => onPick(time)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-left text-sm whitespace-nowrap tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
            time === value && 'bg-action font-semibold text-action-foreground hover:bg-action-hover',
          )}
        >
          {timeLabel(time)}
        </button>
      ))}
    </div>
  );
}

/**
 * A native date or time input whose popup is ours, because browsers draw theirs in their own
 * colours. Typing, validation and form registration all still go through the native input.
 */
export function PickerInput({ type, className, inputClassName, ref, ...props }: ComponentProps<'input'> & { type: PickerType; inputClassName: string }) {
  const input = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const day = type === 'time' ? '' : value.slice(0, 10);
  const time = type === 'time' ? value : value.slice(11, 16);

  const toggle = (next: boolean) => {
    if (next) setValue(input.current?.value ?? '');
    setOpen(next);
  };
  const commit = (next: string, close: boolean) => {
    if (input.current) typeInto(input.current, next);
    setValue(next);
    if (close) setOpen(false);
  };
  const limit = (bound: string | number | undefined) => {
    const date = String(bound ?? '').slice(0, 10);
    return DATE.test(date) ? date : undefined;
  };
  const Icon = type === 'time' ? Clock : CalendarDays;

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverAnchor asChild>
        <div className={cn('relative h-10 w-full', className)}>
          <input
            {...props}
            ref={(node) => {
              input.current = node;
              if (typeof ref === 'function') ref(node);
              else if (ref) ref.current = node;
            }}
            type={type}
            data-slot="input"
            className={cn(inputClassName, 'h-full pr-10')}
            onKeyDown={(event) => {
              props.onKeyDown?.(event);
              // The keys browsers use to open their own popup.
              if (event.key === 'F4' || event.key === ' ' || (event.altKey && event.key === 'ArrowDown')) {
                event.preventDefault();
                if (!props.readOnly) toggle(true);
              }
            }}
            onClick={(event) => {
              props.onClick?.(event);
              // Firefox opens its popup on click. Touch devices keep their native wheel pickers.
              if (window.matchMedia('(pointer: fine)').matches) event.preventDefault();
            }}
          />
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={props.disabled || props.readOnly}
              aria-label={type === 'time' ? 'Choose time' : 'Open calendar'}
              className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-highlight focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=open]:text-highlight"
            >
              <Icon className="size-4" />
            </button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-auto p-3"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).querySelector<HTMLElement>('[data-picker-start]')?.focus({ preventScroll: true });
        }}
      >
        {type === 'time' ? (
          <TimeList value={time} className="max-h-64 w-32" onPick={(next) => commit(next, true)} />
        ) : (
          <>
            <div className="flex gap-3">
              <Calendar
                value={day}
                min={limit(props.min)}
                max={limit(props.max)}
                onPick={(next) => (type === 'date' ? commit(next, true) : commit(`${next}T${time || DEFAULT_TIME}`, false))}
              />
              {type === 'datetime-local' && (
                <TimeList value={time} className="h-72 w-26 border-l pl-3" onPick={(next) => commit(`${day || localToday()}T${next}`, true)} />
              )}
            </div>
            {value && (
              <div className="mt-2 flex justify-end border-t pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => commit('', true)}>Clear</Button>
              </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
