import type { CookieOptions } from 'express';
import type { Env } from '../config/env.js';

export const REFRESH_COOKIE = 'mechos_rt';
export const AUTH_COOKIE_PATH = '/api/v1/auth';

export function refreshCookieOptions(env: Pick<Env, 'NODE_ENV' | 'COOKIE_SAME_SITE'>): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production' || env.COOKIE_SAME_SITE === 'none',
    sameSite: env.COOKIE_SAME_SITE,
    path: AUTH_COOKIE_PATH,
  };
}
