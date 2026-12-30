import { apiRequest, hasAccessToken, refreshSession, setAccessToken } from '@/lib/api-client';
import type { WorkshopValues } from '@/lib/validation';
import type { User } from './types';

interface Session {
  user: User;
  accessToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SetupInput extends LoginInput {
  name: string;
  workshop: WorkshopValues;
}

const startSession = async (path: string, body: LoginInput | SetupInput): Promise<User> => {
  const session = await apiRequest<Session>(path, { method: 'POST', body, authenticated: false });
  setAccessToken(session.accessToken);
  return session.user;
};

export const authApi = {
  login: (input: LoginInput) => startSession('/auth/login', input),
  setup: (input: SetupInput) => startSession('/auth/setup', input),
  setupStatus: () =>
    apiRequest<{ setupRequired: boolean }>('/auth/setup-status', { authenticated: false }),
  /** Resolves to null when nobody is signed in. */
  currentUser: async (): Promise<User | null> => {
    if (!hasAccessToken() && !(await refreshSession())) return null;
    return apiRequest<User>('/auth/me');
  },
  logout: async () => {
    await apiRequest<void>('/auth/logout', { method: 'POST', body: {}, authenticated: false });
    setAccessToken(null);
  },
};
