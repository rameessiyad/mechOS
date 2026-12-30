import { MessageSquarePlus } from 'lucide-react';
import { useState } from 'react';
import { TONE_CLASSES } from '@/components/data/StatusPill';
import { ErrorState } from '@/components/feedback/States';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import type { VehicleCategory } from '@/features/vehicles/types';
import { cn } from '@/lib/utils';
import { useInspectionTemplate } from './api';
import { INSPECTION_RESULTS, type InspectionEntry, type InspectionResult } from './types';

const keyOf = (category: string, itemName: string) => `${category}|${itemName}`;

interface InspectionEditorProps {
  category: VehicleCategory;
  value: InspectionEntry[];
  onChange: (value: InspectionEntry[]) => void;
}

export function InspectionEditor({ category, value, onChange }: InspectionEditorProps) {
  const template = useInspectionTemplate(category);
  const [remarking, setRemarking] = useState<Set<string>>(new Set());

  if (!template.data) {
    return template.isError ? <ErrorState error={template.error} onRetry={() => void template.refetch()} /> : <Skeleton className="h-64" />;
  }

  const entries = new Map(value.map((entry) => [keyOf(entry.category, entry.itemName), entry]));
  const set = (section: string, itemName: string, change: Partial<InspectionEntry>) => {
    const key = keyOf(section, itemName);
    const next = { category: section, itemName, result: null, remarks: '', ...entries.get(key), ...change };
    onChange([...value.filter((entry) => keyOf(entry.category, entry.itemName) !== key), next]);
  };

  // Items recorded earlier but no longer in the template stay visible, so saving cannot drop them.
  const sections = template.data.map((section) => ({
    ...section,
    items: [
      ...section.items,
      ...value.filter((entry) => entry.category === section.category && !section.items.includes(entry.itemName)).map((entry) => entry.itemName),
    ],
  }));

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      {sections.map((section) => (
        <section key={section.category} className="content-start overflow-hidden rounded-xl border">
          <h3 className="flex items-center justify-between border-b bg-table-head px-4 py-2.5 text-sm font-semibold">
            {section.label}
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              {section.items.filter((item) => entries.get(keyOf(section.category, item))?.result).length}/{section.items.length} checked
            </span>
          </h3>
          <ul className="divide-y">
            {section.items.map((item) => {
              const key = keyOf(section.category, item);
              const entry = entries.get(key);
              const showRemarks = remarking.has(key) || Boolean(entry?.remarks) || entry?.result === 'NEEDS_ATTENTION';
              return (
                <li key={item} className="grid gap-2 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item}</span>
                    <button type="button" aria-label={`Add remarks for ${item}`} className="text-muted-foreground hover:text-highlight" onClick={() => setRemarking((current) => new Set(current).add(key))}>
                      <MessageSquarePlus className="size-4" />
                    </button>
                  </div>
                  <div role="group" aria-label={item} className="grid grid-cols-3 gap-1 rounded-lg border bg-muted p-1">
                    {(Object.keys(INSPECTION_RESULTS) as InspectionResult[]).map((result) => {
                      const { label, tone } = INSPECTION_RESULTS[result];
                      const selected = entry?.result === result;
                      return (
                        <button
                          key={result}
                          type="button"
                          aria-pressed={selected}
                          aria-label={label}
                          title={label}
                          // Pressing the selected result again clears it.
                          onClick={() => set(section.category, item, { result: selected ? null : result })}
                          className={cn('rounded-md border border-transparent px-1 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground', selected && cn(TONE_CLASSES[tone].pill, 'shadow-xs'))}
                        >
                          {result === 'NOT_APPLICABLE' ? 'N/A' : result === 'NEEDS_ATTENTION' ? 'Attention' : label}
                        </button>
                      );
                    })}
                  </div>
                  {showRemarks && (
                    <Input aria-label={`Remarks for ${item}`} placeholder="Remarks" maxLength={500} value={entry?.remarks ?? ''} onChange={(event) => set(section.category, item, { remarks: event.target.value })} />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export const inspectionPayload = (entries: InspectionEntry[]) => entries.filter((entry) => entry.result || entry.remarks.trim());
