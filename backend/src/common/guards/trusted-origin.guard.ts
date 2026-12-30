import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { parseOrigins, type Env } from '../../config/env.js';

/**
 * CSRF defence for cookie-authenticated routes. Browsers always send Origin on cross-origin
 * POSTs; native apps send none and do not use cookies.
 */
@Injectable()
export class TrustedOriginGuard implements CanActivate {
  private readonly allowed: Set<string>;

  constructor(config: ConfigService<Env, true>) {
    this.allowed = new Set(parseOrigins(config.get('CORS_ORIGINS', { infer: true })));
  }

  canActivate(context: ExecutionContext): boolean {
    const origin = context.switchToHttp().getRequest<Request>().headers.origin;
    if (origin && !this.allowed.has(origin)) {
      throw new ForbiddenException('Origin not allowed');
    }
    return true;
  }
}
