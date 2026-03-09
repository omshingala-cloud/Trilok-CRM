import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const where: any = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [{ name: { contains: String(search) } }, { category: { contains: String(search) } }];
    }
    const products = await prisma.product.findMany({ where, orderBy: { name: 'asc' } });
    res.json({ success: true, data: products });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const product = await prisma.product.create({ data: req.body });
    res.json({ success: true, data: product });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const product = await prisma.product.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: product });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, data: { message: 'Product deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
