import { env } from '@/config/env';

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];
  readonly data: unknown;

  constructor(status: number, message: string, details: string[] = [], data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    this.data = data;
  }
}

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) return error.details[0] ?? error.message;
  return 'Something went wrong. Please try again.';
};

/** Kept in memory only, so injected scripts cannot lift it from storage. */
let accessToken: string | null = null;
let onSessionExpired: () => void = () => {};
let refreshInFlight: Promise<boolean> | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};
export const hasAccessToken = () => accessToken !== null;
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Set false for sign-in style calls, where a 401 is a real answer. */
  authenticated?: boolean;
}

async function send(path: string, { method = 'GET', body }: RequestOptions): Promise<Response> {
  try {
    return await fetch(`${env.apiUrl}${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the MechOS server. Check your connection and try again.');
  }
}

async function parse<T>(response: Response): Promise<T> {
  const payload: unknown =
    response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (!response.ok) {
    const error = payload as { message?: string; errors?: string[]; data?: unknown } | undefined;
    throw new ApiError(
      response.status,
      error?.message ?? 'The server is unavailable. Please try again.',
      error?.errors,
      error?.data,
    );
  }
  return payload as T;
}

async function performRefresh(): Promise<boolean> {
  const response = await send('/auth/refresh', { method: 'POST', body: {} });
  if (response.status === 401) {
    accessToken = null;
    return false;
  }
  const session = await parse<{ accessToken: string }>(response);
  accessToken = session.accessToken;
  return true;
}

/**
 * Refresh tokens are single use, so only one refresh may run at a time:
 * shared promise within a tab, Web Lock across tabs.
 */
export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    // Web Locks exist only in secure contexts (https or localhost).
    if (!navigator.locks) return performRefresh();
    return navigator.locks.request('mechos-refresh', performRefresh);
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { authenticated = true } = options;
  let response = await send(path, options);

  if (response.status === 401 && authenticated) {
    if (await refreshSession()) response = await send(path, options);
    if (response.status === 401) onSessionExpired();
  }
  return parse<T>(response);
}
