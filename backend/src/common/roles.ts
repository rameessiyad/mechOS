import type { UserRole } from '../generated/prisma/enums.js';

/** Who may create and change customer and vehicle records. Everyone signed in may read them. */
export const RECORD_EDITORS: UserRole[] = ['OWNER', 'ADMIN', 'SERVICE_ADVISOR'];
export const RECORD_DELETERS: UserRole[] = ['OWNER', 'ADMIN'];
