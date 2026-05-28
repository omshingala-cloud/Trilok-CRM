/**
 * Prisma configuration.
 *
 * Replaces the deprecated `"prisma"` key in package.json, which Prisma 7
 * will remove. See https://pris.ly/prisma-config for the migration notes.
 *
 * Loaded automatically by every `npx prisma <command>` invocation. The
 * `tsx` devDependency provides the TypeScript loader Prisma needs to
 * read this file (same loader the `seed` script already uses).
 */
import path from 'node:path';
import { defineConfig } from 'prisma/config';

// Load .env so DATABASE_URL / DIRECT_URL are populated for commands
// like `prisma db push` and `prisma migrate`. Without this the Prisma
// CLI now logs "Prisma config detected, skipping environment variable
// loading" and the schema's `env("DATABASE_URL")` resolves to undefined.
//
// On Vercel deploy the .env file is absent and the platform injects env
// vars into `process.env` directly — the try/catch lets that path work
// silently. Requires Node ≥ 20.6 for `process.loadEnvFile`; the project
// already targets Node 20+ on both local dev and Vercel.
try {
  process.loadEnvFile(path.join(process.cwd(), '.env'));
} catch {
  // No .env present (e.g. Vercel). Runtime env vars come from the
  // platform; nothing to do.
}

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    // Run by `npx prisma db seed`. The script itself is unchanged from
    // when it lived under package.json#prisma.seed.
    seed: 'tsx prisma/seed.ts',
  },
});
