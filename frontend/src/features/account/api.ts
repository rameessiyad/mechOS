import { useMutation } from '@tanstack/react-query';
import { sessionKey } from '@/features/auth/session';
import type { User } from '@/features/auth/types';
import { apiRequest } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';

export const useUpdateProfile = () =>
  useMutation({
    mutationFn: (body: { name: string }) => apiRequest<User>('/users/me', { method: 'PATCH', body }),
    onSuccess: (user) => queryClient.setQueryData(sessionKey, user),
  });

export const useChangePassword = () =>
  useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) =>
      apiRequest<void>('/users/me/password', { method: 'POST', body }),
  });
