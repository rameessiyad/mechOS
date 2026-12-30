import type { Request } from 'express';
import type { UserRole } from '../generated/prisma/enums.js';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface AuthUser {
  id: string;
  role: UserRole;
  workshopId: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
