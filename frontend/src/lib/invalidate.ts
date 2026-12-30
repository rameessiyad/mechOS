import { queryClient } from './query-client';

/** Customers, vehicles, bookings, jobs and the dashboard show each other's data, so refresh them together. */
export const invalidateRecords = (deletedId?: string) =>
  Promise.all(
    ['customers', 'vehicles', 'appointments', 'job-cards', 'dashboard'].map((key) =>
      queryClient.invalidateQueries({
        queryKey: [key],
        // Never refetch a record that no longer exists.
        predicate: (query) => deletedId === undefined || query.queryKey[2] !== deletedId,
      }),
    ),
  );
