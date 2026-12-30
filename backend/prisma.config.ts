import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // Migrations prefer a direct (non-pooled) connection. `prisma generate` needs neither.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || '',
  },
});
