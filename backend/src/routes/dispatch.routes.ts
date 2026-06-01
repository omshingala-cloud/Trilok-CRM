import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { dispatchUpsertSchema, type DispatchUpsert } from '../schemas/dispatch.schema.js';
import { logger } from '../utils/logger.js';

const param = (v: unknown): string => Array.isArray(v) ? String(v[0]) : String(v);
const isPlausibleId = (id: string): boolean =>
  id.length > 0 && id.length <= 64 && !/[\s/\\]/.test(id);

const router = Router();
router.use(authMiddleware, activityLogger);

router.get(
  '/',
  asyncRoute(async (_req, res) => {
    const dispatches = await prisma.dispatch.findMany({
      include: { lead: { select: { company: true, stage: true } } },
      orderBy: { dispatchDate: 'desc' },
    });
    res.json({ success: true, data: dispatches });
  }),
);

router.get(
  '/by-lead/:leadId',
  asyncRoute(async (req, res) => {
    const leadId = param(req.params.leadId);
    if (!isPlausibleId(leadId)) throw httpError(400, 'Invalid lead id');
    const dispatches = await prisma.dispatch.findMany({
      where: { leadId },
      orderBy: { dispatchDate: 'desc' },
    });
    res.json({ success: true, data: dispatches });
  }),
);

router.post(
  '/',
  validateBody(dispatchUpsertSchema),
  asyncRoute(async (req, res) => {
    const { id, ...data } = req.body as DispatchUpsert;
    const dispatch = await prisma.dispatch.create({
      data: { ...data, ...(id ? { id } : {}) },
    });
    logger.info({ dispatchId: dispatch.id, user: req.user!.username }, 'dispatch created');
    res.json({ success: true, data: dispatch });
  }),
);

router.put(
  '/:id',
  validateBody(dispatchUpsertSchema),
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid dispatch id');
    const { id: _bodyId, ...data } = req.body as DispatchUpsert;
    const dispatch = await prisma.dispatch.update({ where: { id }, data });
    res.json({ success: true, data: dispatch });
  }),
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid dispatch id');
    await prisma.dispatch.delete({ where: { id } });
    res.json({ success: true, data: { message: 'Dispatch deleted' } });
  }),
);

export default router;
