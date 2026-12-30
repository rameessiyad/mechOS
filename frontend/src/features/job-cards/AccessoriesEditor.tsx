import { Check, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { VehicleCategory } from '@/features/vehicles/types';
import { cn } from '@/lib/utils';
import { ACCESSORY_PRESETS, type Accessory } from './types';

export function AccessoriesEditor({ category, value, onChange }: { category: VehicleCategory; value: Accessory[]; onChange: (value: Accessory[]) => void }) {
  const [custom, setCustom] = useState('');
  const has = (name: string) => value.some((item) => item.accessoryName.toLowerCase() === name.toLowerCase());
  const add = (accessoryName: string) => {
    if (accessoryName && !has(accessoryName)) onChange([...value, { accessoryName, notes: '' }]);
  };
  const remove = (name: string) => onChange(value.filter((item) => item.accessoryName !== name));
  const addCustom = () => {
    add(custom.trim());
    setCustom('');
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {ACCESSORY_PRESETS[category].map((name) => {
          const selected = has(name);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() => (selected ? onChange(value.filter((item) => item.accessoryName.toLowerCase() !== name.toLowerCase())) : add(name))}
              className={cn('flex items-center gap-1.5 rounded-full border border-input bg-field px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-ring/50', selected && 'border-highlight bg-accent text-highlight')}
            >
              {selected ? <Check className="size-3.5" /> : <Plus className="size-3.5" />} {name}
            </button>
          );
        })}
      </div>
      <div className="flex max-w-md gap-2">
        <Input
          aria-label="Other item"
          placeholder="Anything else received"
          maxLength={80}
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addCustom();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={addCustom} disabled={!custom.trim()}>Add</Button>
      </div>
      {value.length > 0 && (
        <ul className="grid gap-2">
          {value.map((item) => (
            <li key={item.accessoryName} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] items-center gap-3">
              <span className="truncate text-sm font-medium">{item.accessoryName}</span>
              <Input
                aria-label={`Notes for ${item.accessoryName}`}
                placeholder="Notes (optional)"
                maxLength={300}
                value={item.notes}
                onChange={(event) => onChange(value.map((other) => (other.accessoryName === item.accessoryName ? { ...other, notes: event.target.value } : other)))}
              />
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${item.accessoryName}`} onClick={() => remove(item.accessoryName)}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
