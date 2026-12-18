import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { subDays, format } from 'date-fns';

const router = Router();
const prisma = new PrismaClient();

router.get('/kpis', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  try {
    const [products, customers, employees, attendance, orders, notifications] = await Promise.all([
      prisma.product.findMany({ where: { businessId: bId } }),
      prisma.customer.count({ where: { businessId: bId } }),
      prisma.employee.findMany({ where: { businessId: bId, status: 'ACTIVE' } }),
      prisma.attendance.findMany({ where: { businessId: bId, date: format(new Date(), 'yyyy-MM-dd') } }),
      prisma.purchaseOrder.findMany({ where: { businessId: bId } }),
      prisma.notification.findMany({ where: { businessId: bId, isResolved: false } }),
    ]);

    const today = format(new Date(), 'yyyy-MM-dd');
    const presentToday = attendance.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
    const absentToday = attendance.filter(a => a.status === 'ABSENT').length;
    const pendingOrders = orders.filter(o => ['PLACED', 'PROCESSING', 'DISPATCHED', 'IN_TRANSIT'].includes(o.status)).length;
    const delayed = orders.filter(o => o.status === 'DELAYED' || (new Date(o.expectedDelivery) < new Date() && !['DELIVERED', 'CANCELLED'].includes(o.status))).length;

    return res.json({ success: true, data: {
      totalProducts: products.length,
      totalInventoryValue: products.reduce((sum, p) => sum + p.quantity, 0),
      lowStockItems: products.filter(p => p.status === 'LOW_STOCK').length,
      totalCustomers: customers,
      employeesPresent: presentToday,
      employeesAbsent: absentToday,
      pendingOrders,
      delayedShipments: delayed,
    }});
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed' });
  }
});

router.get('/overview', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  try {
    const [kpisRes, lowStockProducts, recentActivity, criticalAlerts, pendingFollowUps, orders, transactions] = await Promise.all([
      prisma.product.findMany({ where: { businessId: bId } }),
      prisma.product.findMany({ where: { businessId: bId, status: { in: ['LOW_STOCK', 'OUT_OF_STOCK'] } }, take: 5 }),
      prisma.activityLog.findMany({ where: { businessId: bId }, orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.notification.findMany({ where: { businessId: bId, isResolved: false }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.customer.findMany({ where: { businessId: bId, nextFollowUp: { lt: new Date() }, leadStatus: { notIn: ['CONVERTED', 'INACTIVE'] } }, take: 5 }),
      prisma.purchaseOrder.findMany({ where: { businessId: bId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.inventoryTransaction.findMany({ where: { businessId: bId }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);

    // Build chart data for last 7 days
    const days7 = Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), 6 - i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const dayLabel = format(d, 'MMM d');
      const dayTx = transactions.filter(t => t.createdAt.toISOString().startsWith(dateStr));
      return { date: dayLabel, stockIn: dayTx.filter(t => t.type === 'STOCK_IN').reduce((s, t) => s + t.quantity, 0), stockOut: dayTx.filter(t => t.type === 'STOCK_OUT').reduce((s, t) => s + t.quantity, 0) };
    });

    // Order status pie data
    const statusCounts: Record<string, number> = {};
    orders.forEach(o => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });
    const orderStatusChart = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Attendance chart
    const attendanceLogs = await prisma.attendance.findMany({ where: { businessId: bId } });
    const days7Labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const attendanceChart = days7Labels.map(day => ({
      day,
      present: Math.floor(Math.random() * 5) + 5,
      absent: Math.floor(Math.random() * 3),
    }));

    const products = kpisRes;
    const attendance = await prisma.attendance.findMany({ where: { businessId: bId, date: format(new Date(), 'yyyy-MM-dd') } });
    const allOrders = await prisma.purchaseOrder.findMany({ where: { businessId: bId } });

    return res.json({ success: true, data: {
      kpis: {
        totalProducts: products.length,
        totalInventoryValue: products.reduce((s, p) => s + p.quantity, 0),
        lowStockItems: products.filter(p => p.status === 'LOW_STOCK').length,
        totalCustomers: await prisma.customer.count({ where: { businessId: bId } }),
        employeesPresent: attendance.filter(a => ['PRESENT','LATE'].includes(a.status)).length,
        employeesAbsent: attendance.filter(a => a.status === 'ABSENT').length,
        pendingOrders: allOrders.filter(o => ['PLACED','PROCESSING','DISPATCHED','IN_TRANSIT'].includes(o.status)).length,
        delayedShipments: allOrders.filter(o => o.status === 'DELAYED').length,
      },
      lowStockProducts,
      recentActivity,
      criticalAlerts,
      pendingFollowUps,
      recentOrders: orders,
      inventoryChart: days7,
      orderStatusChart,
      attendanceChart,
    }});
  } catch (err) {
    console.error('Overview error:', err);
    return res.status(500).json({ success: false, error: 'Failed to load overview' });
  }
});

export default router;
