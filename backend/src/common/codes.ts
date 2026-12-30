import type { Prisma } from '../generated/prisma/client.js';

/**
 * Next human readable number, such as JC-000001. Call inside the transaction that creates the
 * record: the row lock taken by the increment serialises concurrent callers, and a rollback
 * returns the number.
 */
export async function nextCode(
  tx: Prisma.TransactionClient,
  workshopId: string,
  key: string,
  prefix: string,
  width: number,
): Promise<string> {
  const counter = await tx.counter.upsert({
    where: { workshopId_key: { workshopId, key } },
    create: { workshopId, key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return `${prefix}-${String(counter.value).padStart(width, '0')}`;
}
