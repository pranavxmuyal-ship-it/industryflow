import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { analyticsApi } from '../services/api';
import { BarChart3, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#1B2B4B', '#E8A020', '#3B6CB7', '#E85D3A', '#B8C8E8'];

function ChartCard({ title, children, onExport }: { title: string; children: React.ReactNode; onExport?: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold text-primary-text">{title}</h3>
        {onExport && (
          <button onClick={onExport} className="text-secondary-text hover:text-primary-text p-1.5 rounded-lg hover:bg-soft-grey transition-colors">
            <Download size={14} />
          </button>
        )}
      </div>
      {children}
    </motion.div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Record<string, unknown[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'inventory' | 'attendance' | 'customers' | 'supply-chain'>('inventory');
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [inv, att, cust, sc] = await Promise.all([
          analyticsApi.getInventoryReport({ days: dateRange }),
          analyticsApi.getAttendanceReport({ days: dateRange }),
          analyticsApi.getCustomerReport({ days: dateRange }),
          analyticsApi.getSupplyChainReport({ days: dateRange }),
        ]);
        setData({
          inventory: inv.data.data,
          attendance: att.data.data,
          customers: cust.data.data,
          supplyChain: sc.data.data,
        });
      } catch { toast.error('Failed to load analytics'); }
      finally { setIsLoading(false); }
    };
    fetchAll();
  }, [dateRange]);

  const tabs = [
    { key: 'inventory', label: 'Inventory' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'customers', label: 'Customers' },
    { key: 'supply-chain', label: 'Supply Chain' },
  ] as const;

  const exportCSV = (dataKey: string) => {
    const rows = data[dataKey] || [];
    if (!rows.length) { toast.error('No data to export'); return; }
    const headers = Object.keys(rows[0] as Record<string, unknown>).join(',');
    const values = rows.map((r) => Object.values(r as Record<string, unknown>).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${values}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${dataKey}-report.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-soft-grey rounded-xl w-48 animate-pulse" />
        <div className="grid md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-64 animate-pulse bg-soft-grey/50" />
          ))}
        </div>
      </div>
    );
  }

  const inventoryData = data.inventory as Array<Record<string, unknown>> || [];
  const attendanceData = data.attendance as Array<Record<string, unknown>> || [];
  const customerData = data.customers as Array<Record<string, unknown>> || [];
  const supplyData = data.supplyChain as Array<Record<string, unknown>> || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Business Analytics</h1>
          <p className="text-secondary-text text-sm mt-1">Insights based on your actual business data</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="select-field py-2 text-sm">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border border-soft-grey rounded-xl overflow-hidden w-fit">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`px-5 py-2.5 text-sm font-medium transition-colors ${activeTab === t.key ? 'bg-navy text-white' : 'bg-white text-secondary-text hover:bg-background'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Inventory Analytics */}
      {activeTab === 'inventory' && (
        <div className="grid md:grid-cols-2 gap-6">
          <ChartCard title="Stock Movement (In vs Out)" onExport={() => exportCSV('inventory')}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={inventoryData.slice(0, 20)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="stockIn" fill="#1B2B4B" radius={[3, 3, 0, 0]} name="Stock In" />
                <Bar dataKey="stockOut" fill="#E8A020" radius={[3, 3, 0, 0]} name="Stock Out" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Stock by Category">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={(data.inventoryCategoryChart as Array<Record<string, unknown>>) || [
                  { name: 'Electronics', value: 35 }, { name: 'Apparel', value: 25 },
                  { name: 'Hardware', value: 20 }, { name: 'Other', value: 20 }
                ]} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                  {(Array.from({ length: 5 })).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Low Stock Frequency" onExport={() => exportCSV('inventory')}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={inventoryData.slice(0, 20)}>
                <defs>
                  <linearGradient id="lowStockGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FDD08A" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FDD08A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Area type="monotone" dataKey="lowStockCount" stroke="#FDD08A" fill="url(#lowStockGrad)" name="Low Stock Items" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Top Products by Movement">
            <div className="space-y-3">
              {(data.topProducts as Array<{ name: string; transactions: number }> || []).slice(0, 6).map((product, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-xs text-secondary-text w-4 font-semibold">{i + 1}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-primary-text">{product.name}</span>
                      <span className="text-xs font-semibold text-secondary-text">{product.transactions} txns</span>
                    </div>
                    <div className="h-1.5 bg-soft-grey rounded-full">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(product.transactions * 5, 100)}%` }}
                        className="h-full bg-navy rounded-full"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      )}

      {/* Attendance Analytics */}
      {activeTab === 'attendance' && (
        <div className="grid md:grid-cols-2 gap-6">
          <ChartCard title="Daily Attendance Trend" onExport={() => exportCSV('attendance')}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={attendanceData.slice(0, 20)}>
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B2B4B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1B2B4B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="present" stroke="#1B2B4B" fill="url(#presentGrad)" name="Present" strokeWidth={2} />
                <Area type="monotone" dataKey="absent" stroke="#DC2626" fill="none" name="Absent" strokeWidth={2} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Attendance by Department">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={(data.departmentAttendance as Array<Record<string, unknown>>) || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Bar dataKey="present" fill="#B8C8E8" radius={[3, 3, 0, 0]} name="Present" />
                <Bar dataKey="absent" fill="#E2E7F0" radius={[3, 3, 0, 0]} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Customer Analytics */}
      {activeTab === 'customers' && (
        <div className="grid md:grid-cols-2 gap-6">
          <ChartCard title="New Customers Over Time" onExport={() => exportCSV('customers')}>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={customerData.slice(0, 20)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Line type="monotone" dataKey="newCustomers" stroke="#1B2B4B" strokeWidth={2} dot={{ fill: '#1B2B4B', r: 3 }} name="New Customers" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Lead Pipeline Distribution">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={(data.leadDistribution as Array<Record<string, unknown>>) || []} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                  {(Array.from({ length: 5 })).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Supply Chain Analytics */}
      {activeTab === 'supply-chain' && (
        <div className="grid md:grid-cols-2 gap-6">
          <ChartCard title="Order Status Distribution" onExport={() => exportCSV('supplyChain')}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={(data.orderStatusDist as Array<Record<string, unknown>>) || []} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                  {(Array.from({ length: 7 })).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Orders Over Time">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={supplyData.slice(0, 15)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5A6478' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E7F0', fontSize: '12px' }} />
                <Bar dataKey="orders" fill="#1B2B4B" radius={[3, 3, 0, 0]} name="Orders" />
                <Bar dataKey="delayed" fill="#DC2626" radius={[3, 3, 0, 0]} name="Delayed" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Empty state for no data */}
      {!isLoading && Object.keys(data).length === 0 && (
        <div className="card text-center py-16">
          <BarChart3 size={48} className="text-secondary-text mx-auto mb-4" />
          <h3 className="font-heading font-bold text-primary-text mb-2">No analytics data yet</h3>
          <p className="text-secondary-text text-sm">Start recording transactions to see analytics here.</p>
        </div>
      )}
    </div>
  );
}
