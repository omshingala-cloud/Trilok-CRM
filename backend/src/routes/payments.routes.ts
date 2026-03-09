import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (_req, res) => {
  try {
    const payments = await prisma.payment.findMany({ orderBy: { dueDate: 'asc' } });
    res.json({ success: true, data: payments });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const payment = await prisma.payment.create({ data: req.body });
    res.json({ success: true, data: payment });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const payment = await prisma.payment.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: payment });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.payment.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Payment deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
