import { z } from 'zod';

/**
 * Quotation boundary schema.
 *
 * Quotations use a client-supplied String id (e.g. "TI-Q-2026-001"). The id
 * pattern is enforced loosely — any non-empty trimmed string is accepted to
 * stay compatible with current frontend numbering rules — but length is
 * capped to bound storage and log-injection surface.
 *
 * Nested `items` replace the flat single-product columns. The route layer
 * is expected to wrap deleteMany + update in `prisma.$transaction`.
 */

const quotationItemSchema = z.object({
  product: z.string().min(1).max(128),
  unit:    z.string().max(16).default('RMTR'),
  size:    z.string().max(64).default(''),
  qty:     z.coerce.number().nonnegative().default(0),
  rate:    z.coerce.number().nonnegative().default(0),
  amount:  z.coerce.number().nonnegative().optional(),
});

// Frontend uses "Under Review" and "Negotiating" as workflow states between
// Pending and Accepted/Rejected. Both are kept here so existing quotations
// (and the Quotations.jsx status picker) round-trip without Zod rejecting them.
const ALLOWED_STATUSES = ['Pending', 'Under Review', 'Negotiating', 'Sent', 'Accepted', 'Rejected', 'Expired'] as const;

export const quotationUpsertSchema = z.object({
  id:              z.string().min(1).max(64).optional(),
  company:         z.string().min(1).max(255),
  contact:         z.string().max(255).default(''),
  phone:           z.string().max(64).default(''),
  email:           z.union([z.string().email(), z.literal('')]).default(''),
  location:        z.string().max(255).default(''),
  subtotal:        z.coerce.number().nonnegative().default(0),
  gstPercent:      z.coerce.number().nonnegative().default(18),
  gstAmount:       z.coerce.number().nonnegative().default(0),
  grandTotal:      z.coerce.number().nonnegative().default(0),
  status:          z.enum(ALLOWED_STATUSES).default('Pending'),
  date:            z.string().min(1).max(32),
  validTill:       z.string().max(32).default(''),
  assignedTo:      z.string().max(64).default(''),
  notes:           z.string().max(4096).default(''),
  termsConditions: z.string().max(8192).default(''),
  createdDate:     z.string().max(32).default(''),
  updatedDate:     z.string().max(32).default(''),
  preparedByName:  z.string().max(255).default(''),
  preparedByPhone: z.string().max(64).default(''),
  preparedByEmail: z.union([z.string().email(), z.literal('')]).default(''),
  items:           z.array(quotationItemSchema).default([]),
});
export type QuotationUpsert = z.infer<typeof quotationUpsertSchema>;
