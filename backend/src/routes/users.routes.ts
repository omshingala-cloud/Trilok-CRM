import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createUserSchema } from '../schemas/user.schema.js';

const router = Router();
router.use(authMiddleware, adminOnly);

router.get('/', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({ include: { permission: true }, orderBy: { id: 'asc' } });
    const data = users.map(u => ({
      id: u.id, username: u.username, role: u.role, salesId: u.salesId, displayName: u.displayName, locked: u.locked,
      permissions: u.permission ? { viewPages: JSON.parse(u.permission.viewPages), editPages: JSON.parse(u.permission.editPages), canExport: u.permission.canExport } : null,
    }));
    res.json({ success: true, data });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', validateBody(createUserSchema), async (req, res) => {
  try {
    const { username, password, role, salesId, displayName } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { username, password: hashed, role: role || 'sales', salesId: salesId || null, displayName: displayName || username } });
    res.json({ success: true, data: { id: user.id, username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { role, salesId, displayName, locked } = req.body;
    const user = await prisma.user.update({ where: { id }, data: { ...(role !== undefined && { role }), ...(salesId !== undefined && { salesId }), ...(displayName !== undefined && { displayName }), ...(locked !== undefined && { locked }) } });
    res.json({ success: true, data: { id: user.id, username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName, locked: user.locked } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id/permissions', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { viewPages, editPages, canExport } = req.body;
    const perm = await prisma.permission.upsert({
      where: { userId },
      update: { viewPages: JSON.stringify(viewPages || []), editPages: JSON.stringify(editPages || []), canExport: canExport ?? false },
      create: { userId, viewPages: JSON.stringify(viewPages || []), editPages: JSON.stringify(editPages || []), canExport: canExport ?? false },
    });
    res.json({ success: true, data: { viewPages: JSON.parse(perm.viewPages), editPages: JSON.parse(perm.editPages), canExport: perm.canExport } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
