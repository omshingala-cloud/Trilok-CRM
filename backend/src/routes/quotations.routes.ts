import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

/** GET all quotations with their line items. */
router.get('/', async (_req, res) => {
  try {
    const quotations = await prisma.quotation.findMany({
      include: { items: true },
      orderBy: { date: 'desc' },
    });
    res.json({ success: true, data: quotations });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

/** POST — create quotation + nested items in one transaction. */
router.post('/', async (req, res) => {
  try {
    const { items, ...quotationData } = req.body;
    const quotation = await prisma.quotation.create({
      data: {
        ...quotationData,
        items: Array.isArray(items) && items.length > 0
          ? { create: items.map((it: Record<string, unknown>) => ({
              product: String(it.product ?? ''),
              unit: String(it.unit ?? 'RMTR'),
              size: String(it.size ?? ''),
              qty: Number(it.qty) || 0,
              rate: Number(it.rate) || 0,
              amount: Number(it.amount) || (Number(it.qty) || 0) * (Number(it.rate) || 0),
            })) }
          : undefined,
      },
      include: { items: true },
    });
    res.json({ success: true, data: quotation });
  } catch (e) {
    console.error('[quotations] create error', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/** PUT — update quotation. Replaces all items (delete old + create new). */
router.put('/:id', async (req, res) => {
  try {
    const { items, id: _ignore, ...quotationData } = req.body;

    // Delete existing items then recreate — simplest approach for
    // a variable-length line-item list.
    await prisma.quotationItem.deleteMany({ where: { quotationId: req.params.id } });

    const quotation = await prisma.quotation.update({
      where: { id: req.params.id },
      data: {
        ...quotationData,
        items: Array.isArray(items) && items.length > 0
          ? { create: items.map((it: Record<string, unknown>) => ({
              product: String(it.product ?? ''),
              unit: String(it.unit ?? 'RMTR'),
              size: String(it.size ?? ''),
              qty: Number(it.qty) || 0,
              rate: Number(it.rate) || 0,
              amount: Number(it.amount) || (Number(it.qty) || 0) * (Number(it.rate) || 0),
            })) }
          : undefined,
      },
      include: { items: true },
    });
    res.json({ success: true, data: quotation });
  } catch (e) {
    console.error('[quotations] update error', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/** DELETE — cascade deletes items via onDelete: Cascade. */
router.delete('/:id', async (req, res) => {
  try {
    await prisma.quotation.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Quotation deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
