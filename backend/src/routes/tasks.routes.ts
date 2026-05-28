import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (req, res) => {
  try {
    const { done, priority } = req.query;
    const where: any = {};
    if (done !== undefined) where.done = done === 'true';
    if (priority) where.priority = priority;
    const tasks = await prisma.task.findMany({ where, orderBy: { dueDate: 'asc' } });
    res.json({ success: true, data: tasks });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    // Phase 3 — Task.id is UUID string. If the client supplied one we
    // honour it; otherwise Prisma's `@default(uuid())` fills it in.
    const task = await prisma.task.create({ data: req.body });
    res.json({ success: true, data: task });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    // Phase 3 — req.params.id is now a UUID string, no parseInt needed.
    const task = await prisma.task.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: task });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id/toggle', async (req, res) => {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) { res.status(404).json({ success: false, error: 'Task not found' }); return; }
    const updated = await prisma.task.update({ where: { id: task.id }, data: { done: !task.done } });
    res.json({ success: true, data: updated });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Task deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
