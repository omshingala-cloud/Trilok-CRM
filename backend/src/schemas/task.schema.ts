import { z } from 'zod';

/**
 * Task boundary schema.
 *
 * Tasks use the same UUID id pattern as Leads (Phase 3): the frontend
 * may supply a client-generated UUID, otherwise Prisma's `@default(uuid())`
 * fills one in. The whitelist closes the mass-assignment hole that
 * existed when routes spread `req.body` directly into `prisma.task.create`.
 */

export const taskUpsertSchema = z.object({
  id:          z.string().min(1).max(64).optional(),
  title:       z.string().min(1).max(255),
  dueDate:     z.string().min(1).max(32),
  priority:    z.enum(['low', 'medium', 'high']).default('medium'),
  done:        z.boolean().default(false),
  company:     z.string().max(255).default(''),
  description: z.string().max(4096).nullable().optional(),
});
export type TaskUpsert = z.infer<typeof taskUpsertSchema>;
