import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, Users, UserCheck, Truck, AlertTriangle, CheckCircle2,
  TrendingUp, TrendingDown, Minus, RefreshCw, Bell, Clock
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { format } from 'date-fns';
import { dashboardApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import { KPICardSkeleton } from '../components/ui/SkeletonLoader';
import StatusBadge from '../components/ui/StatusBadge';
import { subscribeToEvent } from '../services/socket';
import { DashboardData } from '../types';

const COLORS = ['#1B2B4B', '#E8A020', '#3B6CB7', '#E85D3A', '#B8C8E8'];

function KPICard({
  title, value, icon: Icon, color, bgColor, trend, unit = '', onClick
}: {
  title: string; value: number; icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string; bgColor: string; trend?: 'up' | 'down' | 'neutral'; unit?: string;
  onClick?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
      onClick={onClick}
      className={`kpi-card ${onClick ? 'cursor-pointer' : ''}`}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 ${bgColor} rounded-xl flex items-center justify-center`}>
          <Icon size={18} className={color} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            trend === 'up' ? 'text-steel' : trend === 'down' ? 'text-red-500' : 'text-secondary-text'
          }`}>
            {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : <Minus size={12} />}
          </div>
        )}
      </div>
      <div className="font-heading text-3xl font-bold text-primary-text mb-1">
        <AnimatedCounter value={value} suffix={unit} />
      </div>
      <div className="text-sm text-secondary-text">{title}</div>
    </motion.div>
  );
}

export default function OverviewPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { notifications, unreadCount } = useNotificationStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = useCallback(async () => {
    try {
      const response = await dashboardApi.getOverview();
      setData(response.data.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Refresh on real-time events
  useEffect(() => {
    const events = ['STOCK_UPDATED', 'STOCK_LOW', 'ORDER_STATUS_CHANGED', 'ATTENDANCE_UPDATED'];
    const unsubscribers = events.map((event) =>
      subscribeToEvent(event, () => fetchData())
    );
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [fetchData]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

  // Business pulse
  const criticalAlerts = notifications.filter((n) => n.priority === 'CRITICAL' && !n.isResolved);
  const warningAlerts = notifications.filter((n) => n.priority === 'WARNING' && !n.isResolved);
  const pulseStatus = criticalAlerts.length > 0 ? 'critical' : warningAlerts.length > 0 ? 'warning' : 'healthy';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-3xl font-bold text-primary-text mb-1"
          >
            {greeting}, {firstName} 👋
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-secondary-text"
          >
            Here is what's happening across your business today.
          </motion.p>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-xs text-secondary-text">{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
            <span className="text-xs text-secondary-text">·</span>
            <div className="live-indicator">
              <div className="live-dot" />
              <span>Live — updated {format(lastUpdated, 'h:mm a')}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Business Pulse */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium ${
            pulseStatus === 'healthy' ? 'bg-navy/10 border-navy/20 text-steel' :
            pulseStatus === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-700' :
            'bg-red-50 border-red-200 text-red-600'
          }`}>
            {pulseStatus === 'healthy' ? <CheckCircle2 size={14} /> :
             pulseStatus === 'warning' ? <AlertTriangle size={14} /> :
             <AlertTriangle size={14} />}
            {pulseStatus === 'healthy' ? 'All Systems Normal' :
             pulseStatus === 'warning' ? 'Attention Required' :
             'Critical Issues'}
          </div>

          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl border border-soft-grey hover:bg-soft-grey transition-colors text-secondary-text"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div>
        <h2 className="section-title mb-4">Key Metrics</h2>
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <KPICardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard title="Total Products" value={data?.kpis.totalProducts || 0}
              icon={Package} color="text-navy" bgColor="bg-navy/10"
              onClick={() => navigate('/app/inventory')} />
            <KPICard title="Available Inventory" value={data?.kpis.totalInventoryValue || 0}
              icon={Package} color="text-steel" bgColor="bg-steel/10"
              onClick={() => navigate('/app/inventory')} unit="" />
            <KPICard title="Low Stock Items" value={data?.kpis.lowStockItems || 0}
              icon={AlertTriangle} color="text-amber-600" bgColor="bg-amber-100"
              trend={data?.kpis.lowStockItems > 0 ? 'down' : 'neutral'}
              onClick={() => navigate('/app/inventory?filter=LOW_STOCK')} />
            <KPICard title="Total Customers" value={data?.kpis.totalCustomers || 0}
              icon={Users} color="text-navy" bgColor="bg-amber-brand/20"
              onClick={() => navigate('/app/customers')} />
            <KPICard title="Employees Present" value={data?.kpis.employeesPresent || 0}
              icon={UserCheck} color="text-steel" bgColor="bg-steel/10"
              trend="up" onClick={() => navigate('/app/employees')} />
            <KPICard title="Employees Absent" value={data?.kpis.employeesAbsent || 0}
              icon={UserCheck} color="text-red-500" bgColor="bg-red-100"
              trend={data?.kpis.employeesAbsent > 0 ? 'down' : 'neutral'}
              onClick={() => navigate('/app/employees')} />
            <KPICard title="Pending Orders" value={data?.kpis.pendingOrders || 0}
              icon={Truck} color="text-blue-600" bgColor="bg-blue-100"
              onClick={() => navigate('/app/supply-chain')} />
            <KPICard title="Delayed Shipments" value={data?.kpis.delayedShipments || 0}
              icon={Truck} color="text-red-500" bgColor="bg-red-100"
              trend={data?.kpis.delayedShipments > 0 ? 'down' : 'neutral'}
              onClick={() => navigate('/app/supply-chain?filter=DELAYED')} />
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Inventory Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-primary-text">Inventory Movement</h3>
            <span className="text-xs text-secondary-text">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data?.inventoryChart || []}>
              <defs>
                <linearGradient id="stockIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1B2B4B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1B2B4B" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="stockOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E8A020" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E8A020" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5A6478' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5A6478' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0' }} />
              <Area type="monotone" dataKey="stockIn" stroke="#1B2B4B" fill="url(#stockIn)" name="Stock In" strokeWidth={2} />
              <Area type="monotone" dataKey="stockOut" stroke="#E8A020" fill="url(#stockOut)" name="Stock Out" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Pie */}
        <div className="card">
          <h3 className="font-heading font-bold text-primary-text mb-4">Order Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data?.orderStatusChart || []} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {(data?.orderStatusChart || []).map((_: unknown, index: number) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0' }} />
              <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Critical Alerts */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-primary-text">Critical Alerts</h3>
            {unreadCount > 0 && (
              <span className="badge-danger">{unreadCount} unread</span>
            )}
          </div>
          <div className="space-y-3">
            {notifications.filter((n) => !n.isResolved).slice(0, 5).map((notification) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-start gap-3 p-3 rounded-xl ${
                  notification.priority === 'CRITICAL' ? 'bg-red-50 border border-red-100' :
                  notification.priority === 'WARNING' ? 'bg-amber-50 border border-amber-100' :
                  'bg-blue-50 border border-blue-100'
                }`}
              >
                <Bell size={14} className={
                  notification.priority === 'CRITICAL' ? 'text-red-500 mt-0.5' :
                  notification.priority === 'WARNING' ? 'text-amber-600 mt-0.5' :
                  'text-blue-600 mt-0.5'
                } />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-primary-text leading-tight">{notification.title}</div>
                  <div className="text-xs text-secondary-text mt-0.5 truncate">{notification.description}</div>
                </div>
              </motion.div>
            ))}
            {notifications.filter((n) => !n.isResolved).length === 0 && (
              <div className="text-center py-6 text-sm text-secondary-text">
                <CheckCircle2 size={24} className="text-steel mx-auto mb-2" />
                All clear — no active alerts
              </div>
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-primary-text">Low Stock Items</h3>
            <button onClick={() => navigate('/app/inventory?filter=LOW_STOCK')} className="text-xs text-navy hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {(data?.lowStockProducts || []).slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-3 bg-background rounded-xl border border-soft-grey">
                <div>
                  <div className="text-sm font-medium text-primary-text">{product.name}</div>
                  <div className="text-xs text-secondary-text">SKU: {product.sku}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-600">{product.quantity}</div>
                  <div className="text-xs text-secondary-text">of {product.reorderLevel} min</div>
                </div>
              </div>
            ))}
            {(data?.lowStockProducts || []).length === 0 && (
              <div className="text-center py-6 text-sm text-secondary-text">
                <CheckCircle2 size={24} className="text-steel mx-auto mb-2" />
                All stock levels are healthy
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-primary-text">Recent Activity</h3>
            <button onClick={() => navigate('/app/activity')} className="text-xs text-navy hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {(data?.recentActivity || []).slice(0, 6).map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-navy/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-navy">
                    {log.userName?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-primary-text leading-tight">{log.description}</div>
                  <div className="flex items-center gap-1 mt-0.5 text-xs text-secondary-text">
                    <Clock size={10} />
                    {format(new Date(log.createdAt), 'h:mm a')}
                  </div>
                </div>
              </div>
            ))}
            {(data?.recentActivity || []).length === 0 && (
              <div className="text-center py-6 text-sm text-secondary-text">No recent activity</div>
            )}
          </div>
        </div>
      </div>

      {/* Attendance Bar Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-primary-text">Attendance This Week</h3>
          <button onClick={() => navigate('/app/employees')} className="text-xs text-navy hover:underline">
            Manage attendance
          </button>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data?.attendanceChart || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5A6478' }} />
            <YAxis tick={{ fontSize: 11, fill: '#5A6478' }} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0' }} />
            <Bar dataKey="present" fill="#1B2B4B" radius={[4, 4, 0, 0]} name="Present" />
            <Bar dataKey="absent" fill="#E2E7F0" radius={[4, 4, 0, 0]} name="Absent" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pending Follow-ups */}
      {data?.pendingFollowUps && data.pendingFollowUps.length > 0 && (
        <div className="card border-l-4 border-l-amber-400">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-amber-600" />
              <h3 className="font-heading font-bold text-primary-text">Overdue Follow-ups</h3>
            </div>
            <button onClick={() => navigate('/app/customers')} className="text-xs text-navy hover:underline">
              View all
            </button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.pendingFollowUps.slice(0, 3).map((customer) => (
              <div key={customer.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                <div>
                  <div className="text-sm font-medium text-primary-text">{customer.name}</div>
                  <div className="text-xs text-secondary-text">{customer.assignedEmployeeName || 'Unassigned'}</div>
                </div>
                <StatusBadge status={customer.leadStatus} type="lead" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
