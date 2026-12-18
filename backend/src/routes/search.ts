import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response) => {
  const q = (req.query.q as string) || '';
  const bId = req.user!.businessId;
  if (!q.trim()) return res.json({ success: true, data: [] });

  const [products, customers, employees, orders] = await Promise.all([
    prisma.product.findMany({ where: { businessId: bId, OR: [{ name: { contains: q } }, { sku: { contains: q } }] }, take: 3 }),
    prisma.customer.findMany({ where: { businessId: bId, OR: [{ name: { contains: q } }, { email: { contains: q } }] }, take: 3 }),
    prisma.employee.findMany({ where: { businessId: bId, name: { contains: q } }, take: 3 }),
    prisma.purchaseOrder.findMany({ where: { businessId: bId, orderId: { contains: q } }, take: 3 }),
  ]);

  const results = [
    ...products.map(p => ({ type: 'product', name: p.name, id: p.id })),
    ...customers.map(c => ({ type: 'customer', name: c.name, id: c.id })),
    ...employees.map(e => ({ type: 'employee', name: e.name, id: e.id })),
    ...orders.map(o => ({ type: 'order', name: o.orderId, id: o.id })),
  ];

  return res.json({ success: true, data: results });
});

export default router;
