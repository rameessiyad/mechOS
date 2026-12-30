import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { Page } from '@/components/data/DataTable';
import { apiRequest } from '@/lib/api-client';
import { invalidateRecords } from '@/lib/invalidate';
import { queryClient } from '@/lib/query-client';
import type { CustomerValues } from './schema';
import type { Customer, CustomerActivity, CustomerListItem } from './types';

export const useCustomerList = (queryString: string, enabled = true) =>
  useQuery({
    queryKey: ['customers', 'list', queryString],
    queryFn: () => apiRequest<Page<CustomerListItem>>(`/customers?${queryString}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useCustomer = (id: string | undefined) =>
  useQuery({
    queryKey: ['customers', 'detail', id],
    queryFn: () => apiRequest<Customer>(`/customers/${id}`),
    enabled: Boolean(id),
  });

export const useCustomerActivity = (id: string) =>
  useQuery({
    queryKey: ['customers', 'activity', id],
    queryFn: () => apiRequest<{ items: CustomerActivity[] }>(`/customers/${id}/activity`),
  });

export const useSaveCustomer = (id?: string) =>
  useMutation({
    mutationFn: (body: CustomerValues & { allowDuplicate?: boolean }) =>
      apiRequest<Customer>(id ? `/customers/${id}` : '/customers', { method: id ? 'PUT' : 'POST', body }),
    onSuccess: () => invalidateRecords(),
  });

export const useCustomerStatus = () =>
  useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest<Customer>(`/customers/${id}/status`, { method: 'PATCH', body: { isActive } }),
    onSuccess: () => invalidateRecords(),
  });

export const useDeleteCustomer = () =>
  useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/customers/${id}`, { method: 'DELETE' }),
    onSuccess: (_data, id) => invalidateRecords(id),
  });

/** Call once no screen is showing the record any more. */
export const forgetCustomer = (id: string) =>
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] === 'customers' && query.queryKey[2] === id });
