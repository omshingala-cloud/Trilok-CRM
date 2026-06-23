import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { opportunityUpsertSchema, type OpportunityUpsert } from '../schemas/opportunity.schema.js';
import { logger } from '../utils/logger.js';

/** Express params can be string | string[]; we always want string. */
const param = (v: unknown): string => (Array.isArray(v) ? String(v[0]) : String(v));
const isPlausibleId = (id: string): boolean => id.length > 0 && id.length <= 64 && !/[\s/\\]/.test(id);

const router = Router();
router.use(authMiddleware);

router.get(
  '/',
  asyncRoute(async (req, res) => {
    const where: Record<string, unknown> = {};
    // Sales users see only their own opportunities (mirror leads.routes).
    if (req.user!.role === 'sales' && req.user!.salesId) where.assignedTo = req.user!.salesId;
    const opps = await prisma.opportunity.findMany({ where, orderBy: { updatedDate: 'desc' } });
    res.json({ success: true, data: opps });
  }),
);

router.post(
  '/',
  validateBody(opportunityUpsertSchema),
  asyncRoute(async (req, res) => {
    const { id, ...data } = req.body as OpportunityUpsert;
    const opp = await prisma.opportunity.create({
      data: {
        ...data,
        ...(id ? { id } : {}),
        createdDate: data.createdDate || new Date().toISOString().slice(0, 10),
      },
    });
    logger.info({ oppId: opp.id, user: req.user!.username }, 'opportunity created');
    res.json({ success: true, data: opp });
  }),
);

router.put(
  '/:id',
  validateBody(opportunityUpsertSchema),
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid opportunity id');
    const { id: _bodyId, ...data } = req.body as OpportunityUpsert;
    const opp = await prisma.opportunity.update({
      where: { id },
      data: { ...data, updatedDate: new Date().toISOString().slice(0, 10) },
    });
    res.json({ success: true, data: opp });
  }),
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid opportunity id');
    await prisma.opportunity.delete({ where: { id } });
    res.json({ success: true, data: { message: 'Opportunity deleted' } });
  }),
);

export default router;
