import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import type {
  ActivityItem,
  AppointmentItem,
  DashboardSummary,
  JobCardItem,
  ListResult,
  RevenueOverview,
  RevenueRange,
} from './types';

/** Figures go stale quickly: reload on every visit, on tab focus and every few minutes. */
const live = { refetchOnMount: 'always', refetchOnWindowFocus: true, refetchInterval: 5 * 60_000 } as const;

const useDashboardQuery = <T>(key: string, path: string) =>
  useQuery({ queryKey: ['dashboard', key], queryFn: () => apiRequest<T>(`/dashboard/${path}`), ...live });

export const useSummary = () => useDashboardQuery<DashboardSummary>('summary', 'summary');
export const useActivity = () => useDashboardQuery<ListResult<ActivityItem>>('activity', 'activity?limit=6');
export const useUpcomingAppointments = () =>
  useDashboardQuery<ListResult<AppointmentItem>>('appointments', 'upcoming-appointments?limit=5');
export const useRecentJobCards = () =>
  useDashboardQuery<ListResult<JobCardItem>>('job-cards', 'recent-job-cards?limit=5');

export const useRevenue = (range: RevenueRange) =>
  useQuery({
    queryKey: ['dashboard', 'revenue', range],
    queryFn: () => apiRequest<RevenueOverview>(`/dashboard/revenue?range=${range}`),
    placeholderData: keepPreviousData,
    ...live,
  });
