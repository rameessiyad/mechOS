import { useSearchParams } from 'react-router';

export type SortOrder = 'asc' | 'desc';

/**
 * List state (page, search, filters, sort) lives in the URL, so it survives reloads and the back
 * button. Changing anything other than the page returns to page 1.
 */
export function useListParams(defaults: { sortBy: string; sortOrder: SortOrder }) {
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, Number(params.get('page')) || 1);
  const sortBy = params.get('sortBy') ?? defaults.sortBy;
  const sortOrder = (params.get('sortOrder') as SortOrder | null) ?? defaults.sortOrder;

  const set = (changes: Record<string, string | undefined>) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (!('page' in changes)) next.delete('page');
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  };

  const query = new URLSearchParams(params);
  query.set('page', String(page));
  query.set('sortBy', sortBy);
  query.set('sortOrder', sortOrder);

  return {
    page,
    sortBy,
    sortOrder,
    get: (key: string) => params.get(key) ?? undefined,
    set,
    toggleSort: (key: string) =>
      set({ sortBy: key, sortOrder: sortBy === key && sortOrder === 'asc' ? 'desc' : 'asc' }),
    // `view` chooses how records are shown, so it is neither a filter nor cleared with them.
    clear: () => {
      const view = params.get('view');
      setParams(view ? { view } : {}, { replace: true });
    },
    hasFilters: [...params.keys()].some((key) => !['page', 'sortBy', 'sortOrder', 'view'].includes(key)),
    queryString: query.toString(),
  };
}

export type ListParams = ReturnType<typeof useListParams>;
