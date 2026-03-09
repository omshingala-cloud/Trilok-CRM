import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { search, entity, action, limit, offset } = req.query;
    const where: any = {};
    if (entity) where.entity = entity;
    if (action) where.action = action;
    if (search) {
      const s = String(search).toLowerCase();
      where.OR = [{ user: { contains: s } }, { entity: { contains: s } }, { action: { contains: s } }, { entityId: { contains: s } }];
    }
    const take = parseInt(String(limit || '100'));
    const skip = parseInt(String(offset || '0'));
    const [data, total] = await Promise.all([
      prisma.activityLog.findMany({ where, orderBy: { id: 'desc' }, take, skip }),
      prisma.activityLog.count({ where }),
    ]);
    res.json({ success: true, data, total });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
