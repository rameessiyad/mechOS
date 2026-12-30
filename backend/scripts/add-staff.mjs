// Creates a mechanic or service advisor record until staff management exists in the app.
// The password is random and discarded, so the account cannot be used to sign in.
//   npm run staff:add -- "Name" email@example.com MECHANIC
import { randomBytes, randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import 'dotenv/config';
import pg from 'pg';

const ROLES = ['MECHANIC', 'SERVICE_ADVISOR'];
const [name, email, role = 'MECHANIC'] = process.argv.slice(2);

if (!name?.trim() || !email?.includes('@') || !ROLES.includes(role)) {
  console.error(`Usage: npm run staff:add -- "Name" email@example.com [${ROLES.join('|')}]`);
  process.exit(1);
}

const db = new pg.Client({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL });
await db.connect();
try {
  // Timestamps are stored as UTC; column defaults would otherwise follow the server's time zone.
  await db.query("SET TIME ZONE 'UTC'");
  const { rows } = await db.query('SELECT id FROM workshops LIMIT 1');
  if (rows.length === 0) throw new Error('Complete the initial workshop setup first.');
  const passwordHash = await argon2.hash(randomBytes(32).toString('base64url'), {
    type: argon2.argon2id,
  });
  await db.query(
    `INSERT INTO users (id, workshop_id, name, email, password_hash, role, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())`,
    [randomUUID(), rows[0].id, name.trim(), email.trim().toLowerCase(), passwordHash, role],
  );
  console.log(`Added ${role.toLowerCase().replace('_', ' ')}: ${name.trim()}`);
} catch (error) {
  console.error(error.code === '23505' ? 'That email is already in use.' : error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
