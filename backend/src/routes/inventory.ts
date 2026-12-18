import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const computeStatus = (qty: number, reorder: number) =>
  qty === 0 ? 'OUT_OF_STOCK' : qty <= reorder ? 'LOW_STOCK' : 'IN_STOCK';

// GET all products
router.get('/products', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { search, category, status } = req.query as Record<string, string>;
  try {
    const products = await prisma.product.findMany({
      where: {
        businessId: bId,
        ...(search && { OR: [{ name: { contains: search } }, { sku: { contains: search } }] }),
        ...(category && { category }),
        ...(status && { status }),
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Attach supplier name
    const suppliers = await prisma.supplier.findMany({ where: { businessId: bId } });
    const supplierMap = Object.fromEntries(suppliers.map(s => [s.id, s.name]));
    const enriched = products.map(p => ({ ...p, supplierName: p.supplierId ? supplierMap[p.supplierId] : null }));

    return res.json({ success: true, data: enriched });
  } catch (err) { return res.status(500).json({ success: false, error: 'Failed' }); }
});

// GET single product
router.get('/products/:id', async (req: AuthRequest, res: Response) => {
  const p = await prisma.product.findFirst({ where: { id: req.params.id, businessId: req.user!.businessId } });
  if (!p) return res.status(404).json({ success: false, error: 'Not found' });
  return res.json({ success: true, data: p });
});

// POST create product
router.post('/products', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { name, sku, category, description, quantity, reorderLevel, unitPrice, supplierId } = req.body;
  if (!name || !sku || !category) return res.status(400).json({ success: false, error: 'Name, SKU and category required' });

  const existing = await prisma.product.findFirst({ where: { sku, businessId: bId } });
  if (existing) return res.status(409).json({ success: false, error: 'SKU already exists' });

  const qty = Number(quantity) || 0;
  const reorder = Number(reorderLevel) || 10;
  const status = computeStatus(qty, reorder);

  try {
    const product = await prisma.product.create({
      data: { name, sku, category, description, quantity: qty, reorderLevel: reorder, unitPrice: Number(unitPrice) || 0, supplierId: supplierId || null, status, businessId: bId },
    });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'CREATE', entity: 'Product', entityId: product.id, description: `Added product ${name}`, businessId: bId } });
    return res.status(201).json({ success: true, data: product });
  } catch (err) { return res.status(500).json({ success: false, error: 'Failed to create' }); }
});

// PUT update product
router.put('/products/:id', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { name, sku, category, description, quantity, reorderLevel, unitPrice, supplierId } = req.body;
  try {
    const qty = Number(quantity);
    const reorder = Number(reorderLevel);
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { name, sku, category, description, quantity: qty, reorderLevel: reorder, unitPrice: Number(unitPrice), supplierId: supplierId || null, status: computeStatus(qty, reorder), updatedAt: new Date() },
    });
    return res.json({ success: true, data: product });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

// POST stock-in
router.post('/products/:id/stock-in', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { quantity, reason } = req.body;
  const qty = Number(quantity);
  if (!qty || qty <= 0) return res.status(400).json({ success: false, error: 'Invalid quantity' });

  try {
    const product = await prisma.product.findFirst({ where: { id: req.params.id, businessId: bId } });
    if (!product) return res.status(404).json({ success: false, error: 'Not found' });

    const newQty = product.quantity + qty;
    const newStatus = computeStatus(newQty, product.reorderLevel);
    const updated = await prisma.product.update({ where: { id: product.id }, data: { quantity: newQty, status: newStatus, updatedAt: new Date() } });
    await prisma.inventoryTransaction.create({ data: { productId: product.id, type: 'STOCK_IN', quantity: qty, previousQuantity: product.quantity, newQuantity: newQty, reason, userId: req.user!.id, userName: req.user!.name, businessId: bId } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'STOCK_IN', entity: 'Product', entityId: product.id, previousValue: `${product.quantity}`, newValue: `${newQty}`, description: `Stock in ${qty} units for ${product.name}`, businessId: bId } });

    // Emit real-time event
    const io = req.app.get('io');
    if (io) io.to(`business_${bId.substring(0, 8)}`).emit('STOCK_UPDATED', { productId: product.id, newQty });

    return res.json({ success: true, data: updated });
  } catch { return res.status(500).json({ success: false, error: 'Stock in failed' }); }
});

// POST stock-out
router.post('/products/:id/stock-out', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { quantity, reason } = req.body;
  const qty = Number(quantity);
  if (!qty || qty <= 0) return res.status(400).json({ success: false, error: 'Invalid quantity' });

  try {
    const product = await prisma.product.findFirst({ where: { id: req.params.id, businessId: bId } });
    if (!product) return res.status(404).json({ success: false, error: 'Not found' });
    if (product.quantity < qty) return res.status(400).json({ success: false, error: 'Insufficient stock' });

    const newQty = product.quantity - qty;
    const newStatus = computeStatus(newQty, product.reorderLevel);
    const updated = await prisma.product.update({ where: { id: product.id }, data: { quantity: newQty, status: newStatus, updatedAt: new Date() } });
    await prisma.inventoryTransaction.create({ data: { productId: product.id, type: 'STOCK_OUT', quantity: qty, previousQuantity: product.quantity, newQuantity: newQty, reason, userId: req.user!.id, userName: req.user!.name, businessId: bId } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'STOCK_OUT', entity: 'Product', entityId: product.id, previousValue: `${product.quantity}`, newValue: `${newQty}`, description: `Stock out ${qty} units from ${product.name}`, businessId: bId } });

    // Low stock notification
    if (newStatus === 'LOW_STOCK' || newStatus === 'OUT_OF_STOCK') {
      await prisma.notification.create({ data: { type: 'STOCK_LOW', priority: newStatus === 'OUT_OF_STOCK' ? 'CRITICAL' : 'WARNING', title: `${newStatus === 'OUT_OF_STOCK' ? 'Out of Stock' : 'Low Stock'}: ${product.name}`, description: `${product.name} has only ${newQty} units remaining (reorder level: ${product.reorderLevel})`, relatedId: product.id, relatedType: 'Product', businessId: bId } });
      const io = req.app.get('io');
      if (io) io.to(`business_${bId.substring(0, 8)}`).emit('STOCK_LOW', { productId: product.id, productName: product.name, quantity: newQty });
    }

    return res.json({ success: true, data: updated });
  } catch { return res.status(500).json({ success: false, error: 'Stock out failed' }); }
});

// POST adjust
router.post('/products/:id/adjust', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { quantity, reason } = req.body;
  const qty = Number(quantity);
  if (qty < 0) return res.status(400).json({ success: false, error: 'Quantity cannot be negative' });

  try {
    const product = await prisma.product.findFirst({ where: { id: req.params.id, businessId: bId } });
    if (!product) return res.status(404).json({ success: false, error: 'Not found' });

    const newStatus = computeStatus(qty, product.reorderLevel);
    const updated = await prisma.product.update({ where: { id: product.id }, data: { quantity: qty, status: newStatus, updatedAt: new Date() } });
    await prisma.inventoryTransaction.create({ data: { productId: product.id, type: 'ADJUSTMENT', quantity: qty, previousQuantity: product.quantity, newQuantity: qty, reason, userId: req.user!.id, userName: req.user!.name, businessId: bId } });
    return res.json({ success: true, data: updated });
  } catch { return res.status(500).json({ success: false, error: 'Adjustment failed' }); }
});

// GET transactions
router.get('/transactions', async (req: AuthRequest, res: Response) => {
  const { productId } = req.query as Record<string, string>;
  const transactions = await prisma.inventoryTransaction.findMany({
    where: { businessId: req.user!.businessId, ...(productId && { productId }) },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return res.json({ success: true, data: transactions });
});

export default router;
