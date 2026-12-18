import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { priority } = req.query as Record<string, string>;
  const notifications = await prisma.notification.findMany({
    where: { businessId: req.user!.businessId, ...(priority && { priority }) },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return res.json({ success: true, data: notifications });
});

router.patch('/:id/read', async (req: AuthRequest, res: Response) => {
  const n = await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
  return res.json({ success: true, data: n });
});

router.patch('/mark-all-read', async (req: AuthRequest, res: Response) => {
  await prisma.notification.updateMany({ where: { businessId: req.user!.businessId, isRead: false }, data: { isRead: true } });
  return res.json({ success: true });
});

router.patch('/:id/resolve', async (req: AuthRequest, res: Response) => {
  const n = await prisma.notification.update({ where: { id: req.params.id }, data: { isResolved: true, isRead: true } });
  return res.json({ success: true, data: n });
});

export default router;
