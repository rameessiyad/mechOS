import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import type { ListParams } from '@/hooks/use-list-params';
import { cn } from '@/lib/utils';

export interface FilterDefinition {
  key: string;
  label: string;
  allLabel: string;
  options: { value: string; label: string }[];
}

function SearchBox({ value, onSearch, placeholder }: { value: string; onSearch: (value: string) => void; placeholder: string }) {
  const [text, setText] = useState(value);
  const debounced = useDebouncedCallback(onSearch);

  // Follow the URL when it changes from outside, e.g. "Clear filters" or the back button.
  useEffect(() => {
    setText((current) => (current.trim() === value ? current : value));
  }, [value]);

  return (
    <div className="relative min-w-full flex-1 sm:min-w-64">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={100}
        className="pl-10"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          debounced(event.target.value.trim());
        }}
      />
    </div>
  );
}

interface ToolbarProps {
  params: ListParams;
  searchPlaceholder: string;
  filters: FilterDefinition[];
  /** Adds a from/to date range, stored as `from` and `to`. */
  dateRange?: string;
}

export function ListToolbar({ params, searchPlaceholder, filters, dateRange }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b p-4">
      <SearchBox value={params.get('search') ?? ''} onSearch={(search) => params.set({ search })} placeholder={searchPlaceholder} />
      {filters.map((filter) => (
        <Select key={filter.key} value={params.get(filter.key) ?? 'all'} onValueChange={(value) => params.set({ [filter.key]: value === 'all' ? undefined : value })}>
          <SelectTrigger aria-label={filter.label} className={cn('min-w-36 flex-1 sm:flex-none', params.get(filter.key) && 'border-primary/60 bg-accent font-medium')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{filter.allLabel}</SelectItem>
            {filter.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      {dateRange &&
        (['from', 'to'] as const).map((key) => (
          <label key={key} className="flex min-w-40 flex-1 items-center gap-2 text-sm text-muted-foreground sm:flex-none">
            {key === 'from' ? 'From' : 'To'}
            <Input type="date" aria-label={`${dateRange} ${key}`} className="w-full sm:w-40" value={params.get(key) ?? ''} onChange={(event) => params.set({ [key]: event.target.value || undefined })} />
          </label>
        ))}
      {params.hasFilters && (
        <Button variant="ghost" onClick={params.clear}>
          <X /> Clear
        </Button>
      )}
    </div>
  );
}
