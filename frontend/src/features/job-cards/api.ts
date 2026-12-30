import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { Page } from '@/components/data/DataTable';
import type { VehicleCategory } from '@/features/vehicles/types';
import { apiRequest, getErrorMessage } from '@/lib/api-client';
import { invalidateRecords } from '@/lib/invalidate';
import { queryClient } from '@/lib/query-client';
import { toast } from '@/lib/toast';
import type { InspectionSection, JobCard, JobCardListItem } from './types';

export const useJobCardList = (queryString: string, enabled = true) =>
  useQuery({
    queryKey: ['job-cards', 'list', queryString],
    queryFn: () => apiRequest<Page<JobCardListItem>>(`/job-cards?${queryString}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useJobBoard = (queryString: string, enabled = true) =>
  useQuery({
    queryKey: ['job-cards', 'board', queryString],
    queryFn: () => apiRequest<{ items: JobCardListItem[] }>(`/job-cards/board?${queryString}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useJobCard = (id: string) =>
  useQuery({
    queryKey: ['job-cards', 'detail', id],
    queryFn: () => apiRequest<JobCard>(`/job-cards/${id}`),
  });

export const useInspectionTemplate = (category: VehicleCategory | undefined) =>
  useQuery({
    queryKey: ['inspection-template', category],
    queryFn: () => apiRequest<{ sections: InspectionSection[] }>(`/job-cards/inspection-template?category=${category}`),
    select: (data) => data.sections,
    enabled: Boolean(category),
    staleTime: Infinity,
  });

export const useCheckIn = () =>
  useMutation({
    mutationFn: (body: Record<string, unknown>) => apiRequest<JobCard>('/job-cards/check-in', { method: 'POST', body }),
    onSuccess: () => invalidateRecords(),
  });

interface Change {
  /** Appended to /job-cards/:id */
  path?: '' | '/complaints' | '/inspection' | '/accessories' | '/mechanics' | '/status';
  method: 'PUT' | 'PATCH';
  body: unknown;
  message: string;
}

/** Every change returns the whole job card, so the page updates without a second request. */
export const useJobCardChange = (id: string) =>
  useMutation({
    mutationFn: ({ path = '', method, body }: Change) => apiRequest<JobCard>(`/job-cards/${id}${path}`, { method, body }),
    onSuccess: (jobCard, { message }) => {
      queryClient.setQueryData(['job-cards', 'detail', id], jobCard);
      toast.success(message);
      void invalidateRecords();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      // Someone else may have changed the job; show what is true now.
      void queryClient.invalidateQueries({ queryKey: ['job-cards', 'detail', id] });
    },
  });
