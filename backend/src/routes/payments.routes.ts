import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { paymentUpsertSchema, type PaymentUpsert } from '../schemas/payment.schema.js';
import { logger } from '../utils/logger.js';

const param = (v: unknown): string => Array.isArray(v) ? String(v[0]) : String(v);
const isPlausibleId = (id: string): boolean =>
  id.length > 0 && id.length <= 64 && !/[\s/\\]/.test(id);

const router = Router();
router.use(authMiddleware, activityLogger);

router.get(
  '/',
  asyncRoute(async (_req, res) => {
    const payments = await prisma.payment.findMany({ orderBy: { dueDate: 'asc' } });
    res.json({ success: true, data: payments });
  }),
);

router.post(
  '/',
  validateBody(paymentUpsertSchema),
  asyncRoute(async (req, res) => {
    const { id, ...data } = req.body as PaymentUpsert;
    if (!id) throw httpError(400, 'Payment id is required');
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid payment id');
    const payment = await prisma.payment.create({
      data: { id, ...data },
    });
    logger.info({ paymentId: payment.id, user: req.user!.username }, 'payment created');
    res.json({ success: true, data: payment });
  }),
);

router.put(
  '/:id',
  validateBody(paymentUpsertSchema),
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid payment id');
    const { id: _bodyId, ...data } = req.body as PaymentUpsert;
    const payment = await prisma.payment.update({
      where: { id },
      data,
    });
    res.json({ success: true, data: payment });
  }),
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid payment id');
    await prisma.payment.delete({ where: { id } });
    res.json({ success: true, data: { message: 'Payment deleted' } });
  }),
);

export default router;
