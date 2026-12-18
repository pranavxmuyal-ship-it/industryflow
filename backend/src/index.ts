import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import inventoryRoutes from './routes/inventory';
import customersRoutes from './routes/customers';
import employeesRoutes from './routes/employees';
import supplyChainRoutes from './routes/supplychain';
import notificationsRoutes from './routes/notifications';
import analyticsRoutes from './routes/analytics';
import activityRoutes from './routes/activity';
import searchRoutes from './routes/search';
import { authenticateToken } from './middleware/auth';

const app = express();
const httpServer = createServer(app);

const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3001',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
];

const io = new Server(httpServer, {
  cors: { origin: allowedOrigins, methods: ['GET', 'POST'], credentials: true },
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);
app.use('/api/inventory', authenticateToken, inventoryRoutes);
app.use('/api/customers', authenticateToken, customersRoutes);
app.use('/api/employees', authenticateToken, employeesRoutes);
app.use('/api/supply-chain', authenticateToken, supplyChainRoutes);
app.use('/api/notifications', authenticateToken, notificationsRoutes);
app.use('/api/analytics', authenticateToken, analyticsRoutes);
app.use('/api/activity', authenticateToken, activityRoutes);
app.use('/api/search', authenticateToken, searchRoutes);

// Socket.IO
io.on('connection', (socket) => {
  const token = socket.handshake.auth?.token;
  if (token) {
    // Join business room based on token (simplified)
    socket.join(`business_${token.substring(0, 8)}`);
  }
  socket.on('disconnect', () => {});
});

const PORT = Number(process.env.PORT) || 5000;
httpServer.listen(PORT, () => {
  console.log(`\n🚀 IndustryFlow API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);
});

export { io };
