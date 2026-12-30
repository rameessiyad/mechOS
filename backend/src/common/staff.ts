import { BadRequestException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import type { UserRole } from '../generated/prisma/enums.js';

export const ADVISOR_ROLES: UserRole[] = ['OWNER', 'ADMIN', 'SERVICE_ADVISOR'];
export const MECHANIC_ROLES: UserRole[] = ['MECHANIC'];

/** Rejects ids that are not active users of this workshop holding one of the roles. */
export async function assertStaff(
  db: Prisma.TransactionClient,
  workshopId: string,
  ids: string[],
  roles: UserRole[],
  label: string,
): Promise<void> {
  if (ids.length === 0) return;
  const found = await db.user.count({
    where: { id: { in: ids }, workshopId, isActive: true, role: { in: roles } },
  });
  if (found !== ids.length) throw new BadRequestException(`Select a valid ${label}`);
}
