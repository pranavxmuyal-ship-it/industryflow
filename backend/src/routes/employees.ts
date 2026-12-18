import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { format } from 'date-fns';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { search, department } = req.query as Record<string, string>;
  const employees = await prisma.employee.findMany({
    where: { businessId: req.user!.businessId, ...(search && { OR: [{ name: { contains: search } }, { email: { contains: search } }] }), ...(department && { department }) },
    orderBy: { name: 'asc' },
  });
  return res.json({ success: true, data: employees });
});

router.post('/', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { name, department, designation, email, phone, status } = req.body;
  if (!name || !department || !email) return res.status(400).json({ success: false, error: 'Name, department and email required' });
  try {
    const count = await prisma.employee.count({ where: { businessId: bId } });
    const employee = await prisma.employee.create({ data: { employeeId: `EMP${String(count + 1).padStart(3, '0')}`, name, department, designation: designation || '', email, phone, status: status || 'ACTIVE', businessId: bId } });
    await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'CREATE', entity: 'Employee', entityId: employee.id, description: `Added employee ${name}`, businessId: bId } });
    return res.status(201).json({ success: true, data: employee });
  } catch { return res.status(500).json({ success: false, error: 'Create failed' }); }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { name, department, designation, email, phone, status } = req.body;
  try {
    const employee = await prisma.employee.update({ where: { id: req.params.id }, data: { name, department, designation, email, phone, status } });
    return res.json({ success: true, data: employee });
  } catch { return res.status(500).json({ success: false, error: 'Update failed' }); }
});

router.get('/attendance/today', async (req: AuthRequest, res: Response) => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const attendance = await prisma.attendance.findMany({ where: { businessId: req.user!.businessId, date: today } });
  return res.json({ success: true, data: attendance });
});

router.get('/attendance', async (req: AuthRequest, res: Response) => {
  const { date, department } = req.query as Record<string, string>;
  const employees = department ? await prisma.employee.findMany({ where: { businessId: req.user!.businessId, department } }) : null;
  const empIds = employees ? employees.map(e => e.id) : undefined;
  const attendance = await prisma.attendance.findMany({
    where: { businessId: req.user!.businessId, ...(date && { date }), ...(empIds && { employeeId: { in: empIds } }) },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return res.json({ success: true, data: attendance });
});

router.post('/:id/check-in', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const today = format(new Date(), 'yyyy-MM-dd');
  const emp = await prisma.employee.findFirst({ where: { id: req.params.id, businessId: bId } });
  if (!emp) return res.status(404).json({ success: false, error: 'Employee not found' });

  const existing = await prisma.attendance.findFirst({ where: { employeeId: req.params.id, date: today } });
  if (existing) return res.status(409).json({ success: false, error: 'Already checked in today' });

  const now = new Date();
  const hour = now.getHours();
  const status = hour >= 9 ? 'LATE' : 'PRESENT';

  const attendance = await prisma.attendance.create({ data: { employeeId: req.params.id, date: today, checkIn: now, status, businessId: bId } });
  await prisma.activityLog.create({ data: { userId: req.user!.id, userName: req.user!.name, action: 'CHECK_IN', entity: 'Attendance', entityId: attendance.id, description: `${emp.name} checked in`, businessId: bId } });
  return res.status(201).json({ success: true, data: attendance });
});

router.post('/:id/check-out', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const today = format(new Date(), 'yyyy-MM-dd');
  const existing = await prisma.attendance.findFirst({ where: { employeeId: req.params.id, date: today } });
  if (!existing) return res.status(400).json({ success: false, error: 'No check-in found for today' });
  if (existing.checkOut) return res.status(409).json({ success: false, error: 'Already checked out' });

  const attendance = await prisma.attendance.update({ where: { id: existing.id }, data: { checkOut: new Date() } });
  return res.json({ success: true, data: attendance });
});

router.post('/:id/mark-absent', async (req: AuthRequest, res: Response) => {
  const bId = req.user!.businessId;
  const { date } = req.body;
  const emp = await prisma.employee.findFirst({ where: { id: req.params.id, businessId: bId } });
  if (!emp) return res.status(404).json({ success: false, error: 'Not found' });

  const existing = await prisma.attendance.findFirst({ where: { employeeId: req.params.id, date } });
  if (existing) return res.status(409).json({ success: false, error: 'Attendance already recorded' });

  const attendance = await prisma.attendance.create({ data: { employeeId: req.params.id, date, status: 'ABSENT', businessId: bId } });
  return res.json({ success: true, data: attendance });
});

export default router;
