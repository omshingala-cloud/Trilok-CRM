import { z } from 'zod';

/**
 * Payment boundary schema.
 *
 * Payments still use a client-supplied String id (e.g. "INV-2026-001") to
 * match the rest of the CRM's numbering rules. Status is constrained to
 * the three values the frontend KPI/notification logic understands.
 */

const ALLOWED_STATUSES = ['Pending', 'Received', 'Awaiting PO'] as const;

export const paymentUpsertSchema = z.object({
  id:      z.string().min(1).max(64).optional(),
  company: z.string().min(1).max(255),
  amount:  z.coerce.number().nonnegative().default(0),
  type:    z.string().min(1).max(64),
  status:  z.enum(ALLOWED_STATUSES).default('Pending'),
  date:    z.string().max(32).nullable().optional(),
  dueDate: z.string().min(1).max(32),
});
export type PaymentUpsert = z.infer<typeof paymentUpsertSchema>;
