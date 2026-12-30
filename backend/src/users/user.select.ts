import type { Prisma } from '../generated/prisma/client.js';

/** The only user fields that may leave the API. `passwordHash` is deliberately absent. */
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;
