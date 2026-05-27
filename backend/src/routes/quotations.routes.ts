import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { quotationUpsertSchema, type QuotationUpsert } from '../schemas/quotation.schema.js';
import { logger } from '../utils/logger.js';

const router = Router();
router.use(authMiddleware, activityLogger);

/** Helper — Express params can be string | string[]; we always want string. */
const param = (v: unknown): string => Array.isArray(v) ? String(v[0]) : String(v);

/** GET all quotations with their nested line items. */
router.get(
  '/',
  asyncRoute(async (_req, res) => {
    const quotations = await prisma.quotation.findMany({
      include: { items: true },
      orderBy: { date: 'desc' },
    });
    res.json({ success: true, data: quotations });
  }),
);

/** POST — create quotation + nested items. */
router.post(
  '/',
  validateBody(quotationUpsertSchema),
  asyncRoute(async (req, res) => {
    const { items, ...quotationData } = req.body as QuotationUpsert;

    if (!quotationData.id) {
      throw httpError(400, 'Quotation id is required');
    }

    const quotation = await prisma.quotation.create({
      data: {
        ...quotationData,
        id: quotationData.id, // satisfy TS narrowing — checked above
        items: items.length
          ? {
              create: items.map((it) => ({
                product: it.product,
                unit:    it.unit,
                size:    it.size,
                qty:     it.qty,
                rate:    it.rate,
                amount:  it.amount ?? it.qty * it.rate,
              })),
            }
          : undefined,
      },
      include: { items: true },
    });
    logger.info({ quotationId: quotation.id, user: req.user!.username }, 'quotation created');
    res.json({ success: true, data: quotation });
  }),
);

/**
 * PUT — update quotation. The delete + recreate of nested items is now
 * wrapped in `prisma.$transaction` so a mid-flight failure (cold start
 * timeout, connection drop, validation error) can never leave the
 * quotation with zero line items — the previous behaviour silently
 * destroyed every line on the document if the parent update failed.
 */
router.put(
  '/:id',
  validateBody(quotationUpsertSchema),
  asyncRoute(async (req, res) => {
    const { items, id: _ignore, ...quotationData } = req.body as QuotationUpsert;
    const quotationId = param(req.params.id);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.quotationItem.deleteMany({ where: { quotationId } });
      return tx.quotation.update({
        where: { id: quotationId },
        data: {
          ...quotationData,
          items: {
            create: items.map((it) => ({
              product: it.product,
              unit:    it.unit,
              size:    it.size,
              qty:     it.qty,
              rate:    it.rate,
              amount:  it.amount ?? it.qty * it.rate,
            })),
          },
        },
        include: { items: true },
      });
    });
    res.json({ success: true, data: updated });
  }),
);

/** DELETE — cascades to items via onDelete: Cascade in the schema. */
router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    await prisma.quotation.delete({ where: { id: param(req.params.id) } });
    res.json({ success: true, data: { message: 'Quotation deleted' } });
  }),
);

export default router;
