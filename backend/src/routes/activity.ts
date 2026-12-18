import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { search, entity } = req.query as Record<string, string>;
  const logs = await prisma.activityLog.findMany({
    where: { businessId: req.user!.businessId, ...(entity && { entity }), ...(search && { description: { contains: search } }) },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return res.json({ success: true, data: logs });
});

export default router;
