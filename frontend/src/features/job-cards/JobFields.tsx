import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStaff } from '@/features/staff/api';
import { cn } from '@/lib/utils';
import { FUEL_LEVEL_LABELS, type FuelLevel } from './types';

export function FuelGauge({ value, onChange }: { value: FuelLevel | null; onChange: (value: FuelLevel | null) => void }) {
  return (
    <div className="grid content-start gap-1.5">
      <Label id="fuel-level">Fuel level</Label>
      <div role="group" aria-labelledby="fuel-level" className="grid h-10 grid-cols-5 gap-1 rounded-lg border border-input bg-field p-1">
        {(Object.keys(FUEL_LEVEL_LABELS) as FuelLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={value === level}
            onClick={() => onChange(value === level ? null : level)}
            className={cn('rounded-md text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground', value === level && 'bg-primary text-primary-foreground hover:text-primary-foreground')}
          >
            {FUEL_LEVEL_LABELS[level]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdvisorSelect({ value, onChange, current }: { value: string; onChange: (value: string) => void; current?: { id: string; name: string } | null }) {
  const id = useId();
  const staff = useStaff('advisor');
  const options = [...(staff.data ?? [])];
  if (current && !options.some((o) => o.id === current.id)) options.push(current);

  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>Service advisor</Label>
      <Select value={value || 'none'} onValueChange={(next) => onChange(next === 'none' ? '' : next)}>
        <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Not assigned</SelectItem>
          {options.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export function DeliveryInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>Expected delivery</Label>
      <Input id={id} type="datetime-local" className="h-10" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

/** ISO timestamp -> value for a datetime-local input, in the browser's time. */
export const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
export const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);
