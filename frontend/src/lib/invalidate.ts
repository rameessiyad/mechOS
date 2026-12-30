import { queryClient } from './query-client';

/** Customers, vehicles and the dashboard show each other's data, so refresh them together. */
export const invalidateRecords = (deletedId?: string) =>
  Promise.all(
    ['customers', 'vehicles', 'dashboard'].map((key) =>
      queryClient.invalidateQueries({
        queryKey: [key],
        // Never refetch a record that no longer exists.
        predicate: (query) => deletedId === undefined || query.queryKey[2] !== deletedId,
      }),
    ),
  );
