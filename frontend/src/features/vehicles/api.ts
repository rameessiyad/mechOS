import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { Page } from '@/components/data/DataTable';
import { apiRequest } from '@/lib/api-client';
import { invalidateRecords } from '@/lib/invalidate';
import type { toVehiclePayload } from './schema';
import type { ServiceRecord, Vehicle, VehicleListItem } from './types';

export const useVehicleList = (queryString: string) =>
  useQuery({
    queryKey: ['vehicles', 'list', queryString],
    queryFn: () => apiRequest<Page<VehicleListItem>>(`/vehicles?${queryString}`),
    placeholderData: keepPreviousData,
  });

export const useVehicle = (id: string | undefined) =>
  useQuery({
    queryKey: ['vehicles', 'detail', id],
    queryFn: () => apiRequest<Vehicle>(`/vehicles/${id}`),
    enabled: Boolean(id),
  });

export const useServiceHistory = (id: string) =>
  useQuery({
    queryKey: ['vehicles', 'history', id],
    queryFn: () => apiRequest<{ available: boolean; items: ServiceRecord[] }>(`/vehicles/${id}/service-history`),
  });

export const useSaveVehicle = (id?: string) =>
  useMutation({
    mutationFn: (body: ReturnType<typeof toVehiclePayload>) =>
      apiRequest<Vehicle>(id ? `/vehicles/${id}` : '/vehicles', { method: id ? 'PUT' : 'POST', body }),
    onSuccess: () => invalidateRecords(),
  });

export const useVehicleStatus = () =>
  useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest<Vehicle>(`/vehicles/${id}/status`, { method: 'PATCH', body: { isActive } }),
    onSuccess: () => invalidateRecords(),
  });
