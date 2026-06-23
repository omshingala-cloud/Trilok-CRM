import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { leadUpsertSchema, type LeadUpsert } from '../schemas/lead.schema.js';
import { logger } from '../utils/logger.js';
import type { Prisma } from '@prisma/client';
import { isAtOrAfterSync, mapLeadStageToOpp } from '../utils/pipeline.js';

/** Helper — Express params can be string | string[]; we always want string. */
const param = (v: unknown): string => Array.isArray(v) ? String(v[0]) : String(v);

/**
 * Mirror a lead into its linked Opportunity (lead→opportunity pipeline sync).
 * At/after the "Under Discussion" stage we upsert the opp with the mapped
 * stage; below it we remove only an AUTO-created opp (manual/conversion opps
 * are user-owned and preserved). A manually-closed deal is never reopened.
 * Runs inside the same transaction as the lead write so the two stay atomic.
 */
async function syncOpportunityForLead(
  tx: Prisma.TransactionClient,
  lead: { id: string; stage: string; company: string; contact: string; phone: string; email: string; value: number; assignedTo: string; notes: string },
): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const existing = await tx.opportunity.findUnique({ where: { leadId: lead.id } });

  if (isAtOrAfterSync(lead.stage)) {
    const { stage, prob } = mapLeadStageToOpp(lead.stage);
    const amount = lead.value || 0;
    const weightedAmount = Math.round((amount * prob) / 100);
    if (existing) {
      if (existing.stage === 'Closed Won' || existing.stage === 'Closed Lost') return;
      await tx.opportunity.update({
        where: { leadId: lead.id },
        data: { stage, probability: prob, weightedAmount, amount, updatedDate: today },
      });
    } else {
      await tx.opportunity.create({
        data: {
          name: `${lead.company} — Opportunity`,
          company: lead.company, contact: lead.contact, phone: lead.phone, email: lead.email,
          amount, stage, probability: prob, weightedAmount,
          assignedTo: lead.assignedTo || '', source: 'auto', notes: lead.notes || '',
          leadId: lead.id, createdDate: today, updatedDate: today,
        },
      });
    }
  } else if (existing && existing.source === 'auto') {
    await tx.opportunity.delete({ where: { leadId: lead.id } });
  }
}

const router = Router();
router.use(authMiddleware, activityLogger);

router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { search, type, stage, assignedTo } = req.query;
    // Build the where clause from typed query params only — never spread.
    const where: Record<string, unknown> = {};
    if (typeof type === 'string') where.type = type;
    if (typeof stage === 'string') where.stage = stage;
    if (typeof assignedTo === 'string') where.assignedTo = assignedTo;
    if (req.user!.role === 'sales' && req.user!.salesId) where.assignedTo = req.user!.salesId;
    if (typeof search === 'string' && search.length > 0) {
      const s = search.toLowerCase();
      where.OR = [
        { company:  { contains: s } },
        { contact:  { contains: s } },
        { phone:    { contains: s } },
        { location: { contains: s } },
      ];
    }
    const leads = await prisma.lead.findMany({
      where,
      include: { products: true },
      orderBy: { id: 'desc' },
    });
    res.json({ success: true, data: leads });
  }),
);

/**
 * Lightweight UUID format check. We don't fully validate the variant +
 * version — that's a strict-uuid concern; for our purposes, any non-empty
 * id that doesn't contain whitespace or path separators is fine, since
 * the Prisma query will 404 cleanly on an unknown id either way.
 *
 * Phase 3 note: ids are now UUID strings (was INT4). The legacy
 * `parseInt(...)` + `Number.isFinite(...)` validation was removed because
 * any string we accept here is passed straight to Prisma, which validates
 * against the column's `@db.Uuid` type.
 */
const isPlausibleId = (id: string): boolean =>
  id.length > 0 && id.length <= 64 && !/[\s/\\]/.test(id);

router.get(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid lead id');
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { products: true, dispatches: true },
    });
    if (!lead) throw httpError(404, 'Lead not found');
    res.json({ success: true, data: lead });
  }),
);

router.post(
  '/',
  validateBody(leadUpsertSchema),
  asyncRoute(async (req, res) => {
    const { products, id, ...leadData } = req.body as LeadUpsert;

    // Sales users may only create leads assigned to themselves — close the
    // mass-assignment hole that previously let a sales user steal peer
    // leads by setting `assignedTo` to another user's salesId.
    if (req.user!.role === 'sales' && req.user!.salesId) {
      leadData.assignedTo = req.user!.salesId;
    }

    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          ...leadData,
          // If the client supplied a UUID we honour it (Phase 3 — client
          // generates the canonical id). If not, Prisma's `@default(uuid())`
          // fills one in. Either way the response carries the same id back.
          ...(id ? { id } : {}),
          createdDate: leadData.createdDate || new Date().toISOString().slice(0, 10),
          products: products.length
            ? { create: products.map((p) => ({ product: p.product, qty: p.qty || 0 })) }
            : undefined,
        },
        include: { products: true },
      });
      // A lead created directly at "Under Discussion"+ gets an opportunity now.
      await syncOpportunityForLead(tx, created);
      return created;
    });
    logger.info({ leadId: lead.id, user: req.user!.username }, 'lead created');
    res.json({ success: true, data: lead });
  }),
);

router.put(
  '/:id',
  validateBody(leadUpsertSchema),
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid lead id');
    const { products, id: _bodyId, ...leadData } = req.body as LeadUpsert;

    // Same RBAC guard as POST — sales users can't reassign leads.
    if (req.user!.role === 'sales' && req.user!.salesId) {
      leadData.assignedTo = req.user!.salesId;
    }

    // deleteMany + update wrapped in a single transaction so a mid-flight
    // failure doesn't leave a lead with no product rows.
    const lead = await prisma.$transaction(async (tx) => {
      await tx.leadProduct.deleteMany({ where: { leadId: id } });
      const updated = await tx.lead.update({
        where: { id },
        data: {
          ...leadData,
          products: { create: products.map((p) => ({ product: p.product, qty: p.qty || 0 })) },
        },
        include: { products: true },
      });
      // Mirror the (possibly changed) stage into the linked opportunity.
      await syncOpportunityForLead(tx, updated);
      return updated;
    });
    res.json({ success: true, data: lead });
  }),
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid lead id');
    await prisma.lead.delete({ where: { id } });
    res.json({ success: true, data: { message: 'Lead deleted' } });
  }),
);

export default router;
