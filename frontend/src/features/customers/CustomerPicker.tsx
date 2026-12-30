import { Check, ChevronsUpDown, Search, UserPlus } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { cn } from '@/lib/utils';
import { useCustomerList } from './api';

export interface PickedCustomer {
  id: string;
  name: string;
  customerCode: string;
  phone: string;
}

interface CustomerPickerProps {
  id: string;
  value: PickedCustomer | null;
  onChange: (customer: PickedCustomer) => void;
  onCreateNew: () => void;
  invalid?: boolean;
}

/** Server-side search of active customers, usable with mouse or keyboard. */
export function CustomerPicker({ id, value, onChange, onCreateNew, invalid }: CustomerPickerProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(0);
  const debounced = useDebouncedCallback(setSearch, 250);

  const query = useCustomerList(new URLSearchParams({ search, status: 'active', sortBy: 'name', sortOrder: 'asc', pageSize: '8' }).toString(), open);
  const items = query.data?.items ?? [];

  const pick = (customer: PickedCustomer) => {
    onChange(customer);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (items.length ? (index + step + items.length) % items.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const match = items[active];
      if (match) pick(match);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setText('');
        setSearch('');
        setActive(0);
      }}
    >
      <PopoverTrigger asChild>
        <button id={id} type="button" aria-invalid={invalid} className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-field px-3.5 text-left text-sm transition-[border-color,box-shadow] outline-none hover:border-ring/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 aria-invalid:border-destructive data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/25">
          {value ? (
            <span className="truncate">
              <span className="font-medium">{value.name}</span>
              <span className="text-muted-foreground"> · {value.customerCode} · {value.phone}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">Search and select a customer</span>
          )}
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) overflow-hidden p-0">
        <div className="relative border-b p-2">
          <Search className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
            aria-label="Search customers"
            placeholder="Name, phone, email or code"
            className="pl-9"
            value={text}
            onKeyDown={onKeyDown}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
              debounced(event.target.value.trim());
            }}
          />
        </div>
        <ul id={listId} role="listbox" aria-label="Customers" className="max-h-64 overflow-auto p-1.5">
          {items.map((customer, index) => (
            <li
              key={customer.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={value?.id === customer.id}
              onPointerEnter={() => setActive(index)}
              onClick={() => pick(customer)}
              className={cn('flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm', index === active && 'bg-accent')}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{customer.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{customer.customerCode} · {customer.phone}</span>
              </span>
              {value?.id === customer.id && <Check className="size-4 text-highlight" />}
            </li>
          ))}
        </ul>
        {items.length === 0 && (
          <p className="px-3 py-4 text-center text-sm text-muted-foreground">
            {query.isError ? 'Customers could not be loaded.' : query.isFetching ? 'Searching…' : 'No matching customers.'}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onCreateNew();
          }}
          className="flex w-full items-center gap-2 border-t px-3 py-2.5 text-sm font-medium text-highlight hover:bg-accent"
        >
          <UserPlus className="size-4" /> Create a new customer
        </button>
      </PopoverContent>
    </Popover>
  );
}
