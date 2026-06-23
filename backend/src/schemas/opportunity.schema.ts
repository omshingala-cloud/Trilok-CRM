import { z } from 'zod';

/**
 * Opportunity boundary schema. Explicit allowlist (same rationale as
 * lead.schema) used by both POST and PUT on /api/opportunities. `leadId`
 * links back to the source Lead (unique); `organizationId`/`contactId` are
 * loose string refs to localStorage-only records.
 */
export const opportunityUpsertSchema = z.object({
  id:             z.string().min(1).max(64).optional(),
  name:           z.string().max(255).default(''),
  company:        z.string().max(255).default(''),
  contact:        z.string().max(255).default(''),
  phone:          z.string().max(64).default(''),
  email:          z.union([z.string().email(), z.literal('')]).default(''),
  amount:         z.coerce.number().nonnegative().default(0),
  stage:          z.string().max(64).default('Qualification'),
  probability:    z.coerce.number().int().min(0).max(100).default(0),
  weightedAmount: z.coerce.number().nonnegative().default(0),
  assignedTo:     z.string().max(64).default(''),
  expectedClose:  z.string().max(32).default(''),
  source:         z.string().max(64).default(''),
  notes:          z.string().max(4096).default(''),
  organizationId: z.string().max(64).nullable().optional(),
  contactId:      z.string().max(64).nullable().optional(),
  createdDate:    z.string().max(32).default(''),
  updatedDate:    z.string().max(32).default(''),
  leadId:         z.string().max(64).nullable().optional(),
});
export type OpportunityUpsert = z.infer<typeof opportunityUpsertSchema>;
