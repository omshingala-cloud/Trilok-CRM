import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (req, res) => {
  try {
    const { search, type, stage, assignedTo } = req.query;
    const where: any = {};
    if (type) where.type = type;
    if (stage) where.stage = stage;
    if (assignedTo) where.assignedTo = assignedTo;
    if (req.user!.role === 'sales' && req.user!.salesId) where.assignedTo = req.user!.salesId;
    if (search) {
      const s = String(search).toLowerCase();
      where.OR = [
        { company: { contains: s } },
        { contact: { contains: s } },
        { phone: { contains: s } },
        { location: { contains: s } },
      ];
    }
    const leads = await prisma.lead.findMany({ where, include: { products: true }, orderBy: { id: 'desc' } });
    res.json({ success: true, data: leads });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.get('/:id', async (req, res) => {
  try {
    const lead = await prisma.lead.findUnique({ where: { id: parseInt(req.params.id) }, include: { products: true, dispatches: true } });
    if (!lead) { res.status(404).json({ success: false, error: 'Lead not found' }); return; }
    res.json({ success: true, data: lead });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const { products, ...leadData } = req.body;
    const lead = await prisma.lead.create({
      data: {
        ...leadData,
        createdDate: leadData.createdDate || new Date().toISOString().slice(0, 10),
        products: products?.length ? { create: products.map((p: any) => ({ product: p.product, qty: p.qty || 0 })) } : undefined,
      },
      include: { products: true },
    });
    res.json({ success: true, data: lead });
  } catch (e: any) { res.status(500).json({ success: false, error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { products, ...leadData } = req.body;
    // Delete old products and create new ones
    if (products) {
      await prisma.leadProduct.deleteMany({ where: { leadId: id } });
    }
    const lead = await prisma.lead.update({
      where: { id },
      data: {
        ...leadData,
        products: products ? { create: products.map((p: any) => ({ product: p.product, qty: p.qty || 0 })) } : undefined,
      },
      include: { products: true },
    });
    res.json({ success: true, data: lead });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.lead.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, data: { message: 'Lead deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
