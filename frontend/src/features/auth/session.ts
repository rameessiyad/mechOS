import { useMutation, useQuery } from '@tanstack/react-query';
import { setAccessToken, setSessionExpiredHandler } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import { authApi } from './api';
import type { User } from './types';

export const sessionKey = ['session'] as const;
export const setupStatusKey = ['setup-status'] as const;

/** Drops every cached record so the next user never sees the previous one's data. */
export function clearSession() {
  setAccessToken(null);
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionKey[0] });
  queryClient.setQueryData(sessionKey, null);
}

export function startClientSession(user: User) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionKey[0] });
  queryClient.setQueryData(sessionKey, user);
}

setSessionExpiredHandler(clearSession);

export const useSession = () =>
  useQuery({ queryKey: sessionKey, queryFn: authApi.currentUser, staleTime: Infinity });

export const useSetupStatus = () =>
  useQuery({ queryKey: setupStatusKey, queryFn: authApi.setupStatus, staleTime: 0 });

/** The signed-in user. Only call beneath ProtectedRoute. */
export function useCurrentUser(): User {
  const { data } = useSession();
  if (!data) throw new Error('useCurrentUser requires an authenticated route');
  return data;
}

export const useLogout = () => useMutation({ mutationFn: authApi.logout, onSuccess: clearSession });
