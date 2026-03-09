import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (_req, res) => {
  try {
    const quotations = await prisma.quotation.findMany({ orderBy: { date: 'desc' } });
    res.json({ success: true, data: quotations });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const quotation = await prisma.quotation.create({ data: req.body });
    res.json({ success: true, data: quotation });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const quotation = await prisma.quotation.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: quotation });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.quotation.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Quotation deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
