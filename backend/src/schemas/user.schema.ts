import { z } from 'zod';
import { strongPassword } from './auth.schema.js';

/**
 * Admin create-user payload. Password is held to the same strength policy as
 * change-password (see `strongPassword`). Other fields are bounded strings;
 * `role`/`salesId`/`displayName` stay optional to match the route's existing
 * defaulting behaviour.
 */
export const createUserSchema = z.object({
  username: z.string().min(1).max(64),
  password: strongPassword,
  role: z.string().max(32).optional(),
  salesId: z.string().max(64).nullish(),
  displayName: z.string().max(128).optional(),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;
