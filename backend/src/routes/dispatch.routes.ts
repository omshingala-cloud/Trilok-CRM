import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (_req, res) => {
  try {
    const dispatches = await prisma.dispatch.findMany({ include: { lead: { select: { company: true, stage: true } } }, orderBy: { dispatchDate: 'desc' } });
    res.json({ success: true, data: dispatches });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.get('/by-lead/:leadId', async (req, res) => {
  try {
    // Phase 3 — leadId is UUID string, no parseInt needed.
    const dispatches = await prisma.dispatch.findMany({ where: { leadId: req.params.leadId }, orderBy: { dispatchDate: 'desc' } });
    res.json({ success: true, data: dispatches });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    // Phase 3 — client may supply UUID for `id` and `leadId`; both are
    // strings now. Prisma fills in `id` via @default(uuid()) if absent.
    const dispatch = await prisma.dispatch.create({ data: req.body });
    res.json({ success: true, data: dispatch });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const dispatch = await prisma.dispatch.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: dispatch });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.dispatch.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Dispatch deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
