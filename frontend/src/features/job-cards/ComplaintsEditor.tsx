import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Complaint } from './types';

export function ComplaintsEditor({ value, onChange }: { value: Complaint[]; onChange: (value: Complaint[]) => void }) {
  const update = (index: number, change: Partial<Complaint>) =>
    onChange(value.map((item, at) => (at === index ? { ...item, ...change } : item)));

  return (
    <div className="grid gap-3">
      {value.map((complaint, index) => (
        <div key={complaint.id ?? `new-${index}`} className="flex gap-3 rounded-xl border bg-muted/30 p-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-xs font-semibold text-highlight">{index + 1}</span>
          <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-2">
            <Input aria-label={`Complaint ${index + 1}`} placeholder="What is the customer reporting?" maxLength={500} value={complaint.description} onChange={(event) => update(index, { description: event.target.value })} />
            <Input aria-label={`Notes for complaint ${index + 1}`} placeholder="Notes (optional)" maxLength={1000} value={complaint.notes} onChange={(event) => update(index, { notes: event.target.value })} />
          </div>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove complaint ${index + 1}`} onClick={() => onChange(value.filter((_, at) => at !== index))}>
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="w-fit" onClick={() => onChange([...value, { description: '', notes: '' }])}>
        <Plus /> Add complaint
      </Button>
    </div>
  );
}

/** Blank rows are ignored rather than rejected. */
export const complaintPayload = (items: Complaint[]) =>
  items
    .filter((item) => item.description.trim())
    .map(({ id, description, notes }) => ({ ...(id && { id }), description, notes }));
