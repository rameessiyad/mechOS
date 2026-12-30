import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** First, last and the pages around the current one; null marks a gap. */
function pageWindow(current: number, count: number): (number | null)[] {
  const pages = Array.from({ length: count }, (_, i) => i + 1).filter((page) => page === 1 || page === count || Math.abs(page - current) <= 1);
  return pages.flatMap((page, i) => (i > 0 && page - pages[i - 1]! > 1 ? [null, page] : [page]));
}

interface PaginationProps {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
  noun: string;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageSize, pageCount, total, noun, onChange }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t bg-table-head/60 px-5 py-3 sm:px-6">
      <p className="text-sm text-muted-foreground tabular-nums">
        <span className="font-semibold text-foreground">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}</span> of{' '}
        <span className="font-semibold text-foreground">{total}</span> {noun}{total === 1 ? '' : 's'}
      </p>
      {pageCount > 1 && (
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
            <ChevronLeft />
          </Button>
          <span className="px-2 text-sm text-muted-foreground tabular-nums sm:hidden">{page} / {pageCount}</span>
          {pageWindow(page, pageCount).map((target, index) =>
            target === null ? (
              <span key={`gap-${index}`} aria-hidden="true" className="hidden w-6 text-center text-sm text-muted-foreground sm:block">…</span>
            ) : (
              <Button
                key={target}
                variant={target === page ? 'default' : 'ghost'}
                size="sm"
                aria-label={`Page ${target}`}
                aria-current={target === page ? 'page' : undefined}
                className="hidden min-w-8.5 px-2 tabular-nums sm:inline-flex"
                onClick={() => target !== page && onChange(target)}
              >
                {target}
              </Button>
            ),
          )}
          <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
            <ChevronRight />
          </Button>
        </div>
      )}
    </nav>
  );
}
