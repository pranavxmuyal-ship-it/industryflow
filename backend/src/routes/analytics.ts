import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { subDays, format } from 'date-fns';

const router = Router();
const prisma = new PrismaClient();

router.get('/inventory', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const days = Number(req.query.days) || 30;
  const transactions = await prisma.inventoryTransaction.findMany({ where: { businessId: bId, createdAt: { gte: subDays(new Date(), days) } } });
  const data = Array.from({ length: days }, (_, i) => {
    const d = subDays(new Date(), days - 1 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayTx = transactions.filter(t => t.createdAt.toISOString().startsWith(dateStr));
    return { date: format(d, 'MMM d'), stockIn: dayTx.filter(t => t.type === 'STOCK_IN').reduce((s, t) => s + t.quantity, 0), stockOut: dayTx.filter(t => t.type === 'STOCK_OUT').reduce((s, t) => s + t.quantity, 0), lowStockCount: 0 };
  });
  return res.json({ success: true, data });
});

router.get('/attendance', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const days = Number(req.query.days) || 30;
  const attendance = await prisma.attendance.findMany({ where: { businessId: bId } });
  const data = Array.from({ length: Math.min(days, 14) }, (_, i) => {
    const d = subDays(new Date(), Math.min(days, 14) - 1 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayAtt = attendance.filter(a => a.date === dateStr);
    return { date: format(d, 'MMM d'), present: dayAtt.filter(a => ['PRESENT','LATE'].includes(a.status)).length, absent: dayAtt.filter(a => a.status === 'ABSENT').length };
  });
  return res.json({ success: true, data });
});

router.get('/customers', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const days = Number(req.query.days) || 30;
  const customers = await prisma.customer.findMany({ where: { businessId: bId } });
  const data = Array.from({ length: Math.min(days, 14) }, (_, i) => {
    const d = subDays(new Date(), Math.min(days, 14) - 1 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    return { date: format(d, 'MMM d'), newCustomers: customers.filter(c => c.createdAt.toISOString().startsWith(dateStr)).length };
  });
  const leadDist = ['NEW_LEAD','CONTACTED','INTERESTED','CONVERTED','INACTIVE'].map(s => ({ name: s.replace('_',' '), value: customers.filter(c => c.leadStatus === s).length }));
  return res.json({ success: true, data, leadDistribution: leadDist });
});

router.get('/supply-chain', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const days = Number(req.query.days) || 30;
  const orders = await prisma.purchaseOrder.findMany({ where: { businessId: bId } });
  const data = Array.from({ length: Math.min(days, 14) }, (_, i) => {
    const d = subDays(new Date(), Math.min(days, 14) - 1 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayOrders = orders.filter(o => o.createdAt.toISOString().startsWith(dateStr));
    return { date: format(d, 'MMM d'), orders: dayOrders.length, delayed: dayOrders.filter(o => o.status === 'DELAYED').length };
  });
  const statusCounts = ['PLACED','PROCESSING','DISPATCHED','IN_TRANSIT','DELIVERED','DELAYED','CANCELLED'].map(s => ({ name: s, value: orders.filter(o => o.status === s).length }));
  return res.json({ success: true, data, orderStatusDist: statusCounts });
});

export default router;
