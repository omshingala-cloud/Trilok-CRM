import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware, adminOnly);

// Company Profile
router.get('/company-profile', async (_req, res) => {
  try {
    let profile = await prisma.companyProfile.findUnique({ where: { id: 1 } });
    if (!profile) profile = await prisma.companyProfile.create({ data: { id: 1 } });
    res.json({ success: true, data: profile });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/company-profile', async (req, res) => {
  try {
    const profile = await prisma.companyProfile.upsert({ where: { id: 1 }, update: req.body, create: { id: 1, ...req.body } });
    res.json({ success: true, data: profile });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

// Notifications
router.get('/notifications', async (_req, res) => {
  try {
    let prefs = await prisma.notificationPref.findUnique({ where: { id: 1 } });
    if (!prefs) prefs = await prisma.notificationPref.create({ data: { id: 1 } });
    res.json({ success: true, data: prefs });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/notifications', async (req, res) => {
  try {
    const prefs = await prisma.notificationPref.upsert({ where: { id: 1 }, update: req.body, create: { id: 1, ...req.body } });
    res.json({ success: true, data: prefs });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

// Lead Stages
router.get('/lead-stages', async (_req, res) => {
  try {
    const stages = await prisma.leadStage.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ success: true, data: stages });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/lead-stages', async (req, res) => {
  try {
    const stages: { name: string; color: string }[] = req.body.stages || [];
    await prisma.leadStage.deleteMany();
    const created = await Promise.all(stages.map((s, i) => prisma.leadStage.create({ data: { name: s.name, color: s.color, sortOrder: i } })));
    res.json({ success: true, data: created });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
