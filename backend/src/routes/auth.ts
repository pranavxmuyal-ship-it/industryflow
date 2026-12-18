import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const signToken = (user: any, businessName: string) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role, businessId: user.businessId, name: user.name, businessName },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { businessName, ownerName, email, password, industry, location } = req.body;
    if (!businessName || !ownerName || !email || !password) {
      return res.status(400).json({ success: false, error: 'All fields required' });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const business = await prisma.business.create({
      data: { name: businessName, industry: industry || 'Other', location: location || '', ownerName },
    });
    const user = await prisma.user.create({
      data: { name: ownerName, email, password: hashed, role: 'ADMIN', businessId: business.id },
    });

    const token = signToken(user, business.name);
    return res.status(201).json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, businessId: user.businessId, businessName: business.name } } });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const business = await prisma.business.findUnique({ where: { id: user.businessId } });
    const token = signToken(user, business?.name || '');
    return res.json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, businessId: user.businessId, businessName: business?.name || '' } } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    const business = await prisma.business.findUnique({ where: { id: user.businessId } });
    return res.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, businessId: user.businessId, businessName: business?.name || '' } });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => res.json({ success: true }));

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req: Request, res: Response) => {
  // In production this would send an email; here we just acknowledge
  return res.json({ success: true, message: 'If the email exists, reset instructions have been sent.' });
});

export default router;
