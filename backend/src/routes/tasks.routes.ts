import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { taskUpsertSchema, type TaskUpsert } from '../schemas/task.schema.js';
import { logger } from '../utils/logger.js';

const param = (v: unknown): string => Array.isArray(v) ? String(v[0]) : String(v);
const isPlausibleId = (id: string): boolean =>
  id.length > 0 && id.length <= 64 && !/[\s/\\]/.test(id);

const router = Router();
router.use(authMiddleware, activityLogger);

router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { done, priority } = req.query;
    const where: Record<string, unknown> = {};
    if (done !== undefined) where.done = done === 'true';
    if (typeof priority === 'string') where.priority = priority;
    const tasks = await prisma.task.findMany({ where, orderBy: { dueDate: 'asc' } });
    res.json({ success: true, data: tasks });
  }),
);

router.post(
  '/',
  validateBody(taskUpsertSchema),
  asyncRoute(async (req, res) => {
    const { id, ...data } = req.body as TaskUpsert;
    const task = await prisma.task.create({
      data: { ...data, ...(id ? { id } : {}) },
    });
    logger.info({ taskId: task.id, user: req.user!.username }, 'task created');
    res.json({ success: true, data: task });
  }),
);

router.put(
  '/:id',
  validateBody(taskUpsertSchema),
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid task id');
    const { id: _bodyId, ...data } = req.body as TaskUpsert;
    const task = await prisma.task.update({ where: { id }, data });
    res.json({ success: true, data: task });
  }),
);

router.put(
  '/:id/toggle',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid task id');
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw httpError(404, 'Task not found');
    const updated = await prisma.task.update({
      where: { id: task.id },
      data: { done: !task.done },
    });
    res.json({ success: true, data: updated });
  }),
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const id = param(req.params.id);
    if (!isPlausibleId(id)) throw httpError(400, 'Invalid task id');
    await prisma.task.delete({ where: { id } });
    res.json({ success: true, data: { message: 'Task deleted' } });
  }),
);

export default router;
