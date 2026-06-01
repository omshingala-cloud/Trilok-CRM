import { z } from 'zod';

/**
 * Dispatch boundary schema.
 *
 * Phase 3: both `id` and `leadId` are UUID strings. `qty` is the only
 * numeric column on the model; cap it to a sane range to defend against
 * absurd input. All free-text fields are bounded to keep activity-log
 * payloads small.
 */

export const dispatchUpsertSchema = z.object({
  id:           z.string().min(1).max(64).optional(),
  leadId:       z.string().uuid('leadId must be a valid UUID'),
  qty:          z.coerce.number().int().nonnegative().max(1_000_000).default(0),
  dispatchDate: z.string().min(1).max(32),
  transporter:  z.string().max(255).default(''),
  vehicleNo:    z.string().max(64).default(''),
  driverName:   z.string().max(255).default(''),
  driverPhone:  z.string().max(64).default(''),
  challanNo:    z.string().max(128).default(''),
  notes:        z.string().max(4096).default(''),
});
export type DispatchUpsert = z.infer<typeof dispatchUpsertSchema>;
