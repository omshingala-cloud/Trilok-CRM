import { z } from 'zod';

/**
 * Lead boundary schema.
 *
 * Explicit allowlist — only the fields below are accepted, eliminating the
 * mass-assignment risk where `...req.body` was previously spread directly
 * into `prisma.lead.create({ data })`. A sales user POSTing
 * `{ assignedTo: 'otherUser', value: 999999 }` to steal a peer's deal is
 * now a 400 instead of a silent overwrite.
 *
 * NOTE: `assignedTo` is still client-supplied; route-level RBAC must check
 * that a non-admin user can only set `assignedTo` to their own salesId.
 */

const leadProductSchema = z.object({
  product: z.string().min(1).max(128),
  qty: z.coerce.number().int().nonnegative().default(0),
});

export const leadUpsertSchema = z.object({
  // Optional client-generated UUID (Phase 3). When supplied on POST, the
  // backend honours it; when omitted, Prisma's `@default(uuid())` fills
  // one in. Capped at 64 chars to defend against absurd input.
  id:                z.string().min(1).max(64).optional(),
  company:           z.string().min(1).max(255),
  contact:           z.string().max(255).default(''),
  phone:             z.string().max(64).default(''),
  email:             z.union([z.string().email(), z.literal('')]).default(''),
  type:              z.enum(['hot', 'warm', 'cold']).default('warm'),
  stage:             z.string().max(64).default('Inquiry'),
  value:             z.coerce.number().nonnegative().default(0),
  location:          z.string().max(255).default(''),
  lastContact:       z.string().max(32).default(''),
  nextFollowUp:      z.string().max(32).default(''),
  notes:             z.string().max(4096).default(''),
  customerType:      z.string().max(128).default(''),
  source:            z.string().max(64).default('direct'),
  assignedTo:        z.string().max(64).default(''),
  createdDate:       z.string().max(32).default(''),
  quotationSentDate: z.string().max(32).nullable().optional(),
  converted:         z.boolean().default(false),
  convertedDate:     z.string().max(32).nullable().optional(),
  products:          z.array(leadProductSchema).default([]),
});
export type LeadUpsert = z.infer<typeof leadUpsertSchema>;
