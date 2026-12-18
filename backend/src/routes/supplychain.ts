import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/suppliers', async (req: AuthRequest, res: Response) => {
  const { search } = req.query as Record<string, string>;
  const suppliers = await prisma.supplier.findMany({
    where: { businessId: req.user!.businessId, ...(search && { name: { contains: search } }) },
    orderBy: { name: 'asc' },
  });
  return res.json({ success: true, data: suppliers });
});

router.post('/suppliers', async (req: AuthRequest, res: Response) => {
  const { name, contactName, email, phone, address, status } = req.body;
  if (!name) return res.status(400).json({ success: false, error: 'Supplier name required' });
  try {
    const supplier = await prisma.supplier.create({ data: { name, contactName, email, phone, address, status: status || 'ACTIVE', businessId: req.user!.businessId } });
    return res.status(201).json({ success: true, data: supplier });
  } catch { return res.status(500).json({ success: false, error: 'Create failed' }); }
});

router.put('/suppliers/:id', async (req: AuthRequest, res: Response) => {
  const { name, contactName, email, phone, address, status } = req.body;
  try {
    const supplier = await prisma.supplier.update({ where: { id: req.params.id }, data: { name, contactName, email, phone, address, status } });
    return res.json({ success: true, data: supplier });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

router.get('/orders', async (req: AuthRequest, res: Response) => {
  const { search, status } = req.query as Record<string, string>;
  const orders = await prisma.purchaseOrder.findMany({
    where: { businessId: req.user!.businessId, ...(status && { status }) },
    include: { supplier: true, items: true },
    orderBy: { createdAt: 'desc' },
  });
  const enriched = orders.map(o => ({ ...o, supplierName: o.supplier.name }));

  // Check for delayed orders
  const now = new Date();
  for (const order of enriched) {
    if (!['DELIVERED', 'CANCELLED', 'DELAYED'].includes(order.status) && new Date(order.expectedDelivery) < now) {
      await prisma.purchaseOrder.update({ where: { id: order.id }, data: { status: 'DELAYED', updatedAt: new Date() } });
      order.status = 'DELAYED';
      const existing = await prisma.notification.findFirst({ where: { relatedId: order.id, type: 'ORDER_DELAYED', isResolved: false } });
      if (!existing) {
        await prisma.notification.create({ data: { type: 'ORDER_DELAYED', priority: 'WARNING', title: `Order Delayed: ${order.orderId}`, description: `Order from ${order.supplierName} is past its expected delivery date`, relatedId: order.id, relatedType: 'PurchaseOrder', businessId: req.user!.businessId } });
      }
    }
  }

  return res.json({ success: true, data: enriched });
});

router.get('/orders/:id', async (req: AuthRequest, res: Response) => {
  const order = await prisma.purchaseOrder.findFirst({ where: { id: req.params.id, businessId: req.user!.businessId }, include: { supplier: true, items: true } });
  if (!order) return res.status(404).json({ success: false, error: 'Not found' });
  return res.json({ success: true, data: { ...order, supplierName: order.supplier.name } });
});

router.post('/orders', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { supplierId, expectedDelivery, notes, items } = req.body;
  if (!supplierId || !expectedDelivery) return res.status(400).json({ success: false, error: 'Supplier and delivery date required' });
  try {
    const count = await prisma.purchaseOrder.count({ where: { businessId: bId } });
    const orderId = `PO-${String(count + 1).padStart(3, '0')}`;
    const totalAmount = (items || []).reduce((sum: number, i: any) => sum + (Number(i.quantity) * Number(i.unitPrice)), 0);
    const order = await prisma.purchaseOrder.create({
      data: { orderId, supplierId, expectedDelivery: new Date(expectedDelivery), totalAmount, notes, businessId: bId, items: { create: (items || []).map((i: any) => ({ productName: i.productName, quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })) } },
      include: { supplier: true, items: true },
    });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'CREATE', entity: 'Order', entityId: order.id, description: `Created order ${orderId}`, businessId: bId } });
    return res.status(201).json({ success: true, data: { ...order, supplierName: order.supplier.name } });
  } catch (err) { console.error(err); return res.status(500).json({ success: false, error: 'Create failed' }); }
});

router.patch('/orders/:id/status', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { status } = req.body;
  try {
    const order = await prisma.purchaseOrder.update({ where: { id: req.params.id }, data: { status, updatedAt: new Date(), ...(status === 'DELIVERED' && { actualDelivery: new Date() }) } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'UPDATE', entity: 'Order', entityId: order.id, newValue: status, description: `Order ${order.orderId} status updated to ${status}`, businessId: bId } });
    const io = req.app.get('io');
    if (io) io.to(`business_${bId.substring(0, 8)}`).emit('ORDER_STATUS_CHANGED', { orderId: order.id, status });
    return res.json({ success: true, data: order });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

export default router;
