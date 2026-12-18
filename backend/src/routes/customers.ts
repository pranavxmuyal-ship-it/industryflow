import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { search } = req.query as Record<string, string>;
  const customers = await prisma.customer.findMany({
    where: { businessId: req.user!.businessId, ...(search && { OR: [{ name: { contains: search } }, { email: { contains: search } }, { company: { contains: search } }] }) },
    orderBy: { updatedAt: 'desc' },
  });
  return res.json({ success: true, data: customers });
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  const c = await prisma.customer.findFirst({ where: { id: req.params.id, businessId: req.user!.businessId } });
  if (!c) return res.status(404).json({ success: false, error: 'Not found' });
  return res.json({ success: true, data: c });
});

router.post('/', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { name, email, phone, company, category, leadStatus, nextFollowUp, notes } = req.body;
  if (!name || !email) return res.status(400).json({ success: false, error: 'Name and email required' });
  try {
    const customer = await prisma.customer.create({ data: { name, email, phone, company, category: category || 'RETAIL', leadStatus: leadStatus || 'NEW_LEAD', nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : null, notes, businessId: bId } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'CREATE', entity: 'Customer', entityId: customer.id, description: `Added customer ${name}`, businessId: bId } });
    return res.status(201).json({ success: true, data: customer });
  } catch { return res.status(500).json({ success: false, error: 'Create failed' }); }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { name, email, phone, company, category, leadStatus, nextFollowUp, notes } = req.body;
  try {
    const customer = await prisma.customer.update({ where: { id: req.params.id }, data: { name, email, phone, company, category, leadStatus, nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : null, notes, updatedAt: new Date() } });
    return res.json({ success: true, data: customer });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

router.patch('/:id/lead-status', async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  try {
    const customer = await prisma.customer.update({ where: { id: req.params.id }, data: { leadStatus: status, updatedAt: new Date() } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'UPDATE', entity: 'Customer', entityId: req.params.id, newValue: status, description: `Updated lead status to ${status}`, businessId: req.user!.businessId } });
    return res.json({ success: true, data: customer });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

router.post('/:id/interactions', async (req: AuthRequest, res: Response) => {
  const { type, notes } = req.body;
  try {
    const interaction = await prisma.customerInteraction.create({ data: { customerId: req.params.id, type: type || 'NOTE', notes, userId: req.user!.id, userName: req.user!.name } });
    await prisma.customer.update({ where: { id: req.params.id }, data: { lastInteraction: new Date(), updatedAt: new Date() } });
    return res.status(201).json({ success: true, data: interaction });
  } catch { return res.status(500).json({ success: false, error: 'Failed' }); }
});

router.get('/:id/interactions', async (req: AuthRequest, res: Response) => {
  const interactions = await prisma.customerInteraction.findMany({ where: { customerId: req.params.id }, orderBy: { createdAt: 'desc' } });
  return res.json({ success: true, data: interactions });
});

export default router;
