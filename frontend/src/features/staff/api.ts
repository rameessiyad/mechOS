import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';

export interface StaffMember {
  id: string;
  name: string;
}

export const useStaff = (type: 'advisor' | 'mechanic') =>
  useQuery({
    queryKey: ['staff', type],
    queryFn: () => apiRequest<{ items: StaffMember[] }>(`/staff?type=${type}`),
    select: (data) => data.items,
  });
