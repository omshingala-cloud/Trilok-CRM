import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.get('/pipeline', async (_req, res) => {
  try {
    const leads = await prisma.lead.findMany({ select: { stage: true, value: true, type: true } });
    const stages: Record<string, { count: number; value: number }> = {};
    leads.forEach(l => {
      if (!stages[l.stage]) stages[l.stage] = { count: 0, value: 0 };
      stages[l.stage].count++;
      stages[l.stage].value += l.value;
    });
    const types = { hot: 0, warm: 0, cold: 0 };
    leads.forEach(l => { if (l.type in types) (types as any)[l.type]++; });
    res.json({ success: true, data: { stages, types, totalPipeline: leads.reduce((s, l) => s + l.value, 0), totalLeads: leads.length } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.get('/revenue', async (_req, res) => {
  try {
    const payments = await prisma.payment.findMany();
    const received = payments.filter(p => p.status === 'Received').reduce((s, p) => s + p.amount, 0);
    const pending = payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
    res.json({ success: true, data: { received, pending, total: received + pending, payments } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.get('/team-performance', async (_req, res) => {
  try {
    const leads = await prisma.lead.findMany({ select: { assignedTo: true, value: true, type: true } });
    const team = await prisma.salesTeamMember.findMany();
    const perf = team.map(m => {
      const memberLeads = leads.filter(l => l.assignedTo === m.id);
      return {
        id: m.id, name: m.name,
        totalLeads: memberLeads.length,
        pipelineValue: memberLeads.reduce((s, l) => s + l.value, 0),
        hot: memberLeads.filter(l => l.type === 'hot').length,
        warm: memberLeads.filter(l => l.type === 'warm').length,
        cold: memberLeads.filter(l => l.type === 'cold').length,
      };
    });
    res.json({ success: true, data: perf });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
