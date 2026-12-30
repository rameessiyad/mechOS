import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { Page } from '@/components/data/DataTable';
import { apiRequest } from '@/lib/api-client';
import { invalidateRecords } from '@/lib/invalidate';
import type { Appointment, AppointmentStatus } from './types';

export const useAppointmentList = (queryString: string) =>
  useQuery({
    queryKey: ['appointments', 'list', queryString],
    queryFn: () => apiRequest<Page<Appointment>>(`/appointments?${queryString}`),
    placeholderData: keepPreviousData,
  });

export const useCalendar = (queryString: string) =>
  useQuery({
    queryKey: ['appointments', 'calendar', queryString],
    queryFn: () => apiRequest<{ today: string; items: Appointment[] }>(`/appointments/calendar?${queryString}`),
    placeholderData: keepPreviousData,
  });

export const useAppointment = (id: string | undefined) =>
  useQuery({
    queryKey: ['appointments', 'detail', id],
    queryFn: () => apiRequest<Appointment>(`/appointments/${id}`),
    enabled: Boolean(id),
  });

export const useSaveAppointment = (id?: string) =>
  useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiRequest<Appointment>(id ? `/appointments/${id}` : '/appointments', { method: id ? 'PUT' : 'POST', body }),
    onSuccess: () => invalidateRecords(),
  });

export const useAppointmentStatus = () =>
  useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      apiRequest<Appointment>(`/appointments/${id}/status`, { method: 'PATCH', body: { status } }),
    onSettled: () => invalidateRecords(),
  });
