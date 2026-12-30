import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import type { WorkshopValues } from '@/lib/validation';

export interface Workshop extends Omit<WorkshopValues, 'gstNumber'> {
  id: string;
  gstNumber: string | null;
  updatedAt: string;
}

const workshopKey = ['workshop'] as const;

export const useWorkshop = () =>
  useQuery({ queryKey: workshopKey, queryFn: () => apiRequest<Workshop>('/workshop') });

export const useUpdateWorkshop = () =>
  useMutation({
    mutationFn: (body: WorkshopValues) => apiRequest<Workshop>('/workshop', { method: 'PUT', body }),
    onSuccess: (workshop) => queryClient.setQueryData(workshopKey, workshop),
  });
