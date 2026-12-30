import type { UseQueryResult } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ListParams } from '@/hooks/use-list-params';
import { cn } from '@/lib/utils';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  sortKey?: string;
  /** Use responsive classes here to drop less important columns on narrow screens. */
  className?: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

interface DataTableProps<T> {
  query: UseQueryResult<Page<T>>;
  columns: Column<T>[];
  params: ListParams;
  noun: string;
  empty: ReactNode;
}

export function DataTable<T extends { id: string }>({ query, columns, params, noun, empty }: DataTableProps<T>) {
  const { data } = query;
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Deleting or filtering can leave the URL pointing past the last page.
  const pastEnd = !query.isPlaceholderData && data !== undefined && data.total > 0 && params.page > pageCount;
  useEffect(() => {
    if (pastEnd) params.set({ page: String(pageCount) });
  }, [pastEnd, pageCount, params]);

  if (!data && query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (data && data.total === 0) return <>{empty}</>;

  return (
    <div aria-busy={query.isFetching}>
      <Table className={cn('transition-opacity', query.isPlaceholderData && 'opacity-60')}>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => {
              const sorted = column.sortKey === params.sortBy;
              const Icon = !sorted ? ChevronsUpDown : params.sortOrder === 'asc' ? ArrowUp : ArrowDown;
              return (
                <TableHead key={column.header} className={column.className} aria-sort={sorted ? (params.sortOrder === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {column.sortKey ? (
                    <button type="button" onClick={() => params.toggleSort(column.sortKey!)} className={cn('flex items-center gap-1 uppercase hover:text-foreground', sorted && 'text-foreground')}>
                      {column.header}
                      <Icon aria-hidden="true" className={cn('size-3.5', !sorted && 'opacity-50')} />
                    </button>
                  ) : (
                    <span className={cn(column.header === 'Actions' && 'sr-only')}>{column.header}</span>
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data
            ? data.items.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell key={column.header} className={column.className}>{column.cell(row)}</TableCell>
                  ))}
                </TableRow>
              ))
            : Array.from({ length: 6 }, (_, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column.header} className={column.className}>
                      <Skeleton className="h-5 w-full max-w-28" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
      {data && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {(data.page - 1) * data.pageSize + 1}–{Math.min(data.page * data.pageSize, data.total)} of {data.total} {noun}
            {data.total === 1 ? '' : 's'}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={params.page <= 1} onClick={() => params.set({ page: String(params.page - 1) })}>
              <ChevronLeft /> Previous
            </Button>
            <span className="text-sm text-muted-foreground tabular-nums">{params.page} / {pageCount}</span>
            <Button variant="outline" size="sm" disabled={params.page >= pageCount} onClick={() => params.set({ page: String(params.page + 1) })}>
              Next <ChevronRight />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
