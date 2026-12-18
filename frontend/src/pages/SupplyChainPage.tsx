import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Truck, Package, Building2, Edit3, Eye,
  CheckCircle2, Clock, AlertTriangle, X, ChevronRight
} from 'lucide-react';
import { supplyChainApi } from '../services/api';
import { Supplier, PurchaseOrder } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import { TableRowSkeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ORDER_STATUSES = ['PLACED', 'PROCESSING', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'DELAYED', 'CANCELLED'];
const STATUS_STEPS = ['PLACED', 'PROCESSING', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED'];

function ShipmentProgress({ status }: { status: string }) {
  const currentIdx = STATUS_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1">
      {STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-1">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 ${
            i < currentIdx ? 'bg-navy' : i === currentIdx ? 'bg-navy' : 'bg-soft-grey'
          }`}>
            {i < currentIdx ? <CheckCircle2 size={12} className="text-white" /> :
             i === currentIdx ? <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-2 h-2 rounded-full bg-white" /> :
             <div className="w-2 h-2 rounded-full bg-soft-grey" />}
          </div>
          {i < STATUS_STEPS.length - 1 && (
            <div className={`h-0.5 w-4 transition-all duration-500 ${i < currentIdx ? 'bg-navy' : 'bg-soft-grey'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function SupplierForm({ initial, onSave, onClose }: {
  initial?: Partial<Supplier>;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || '', contactName: initial?.contactName || '',
    email: initial?.email || '', phone: initial?.phone || '',
    address: initial?.address || '', status: initial?.status || 'ACTIVE',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Supplier name required'); return; }
    setIsLoading(true);
    try { await onSave(form); } finally { setIsLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Supplier Name *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Acme Wholesale" />
        </div>
        <div>
          <label className="label">Contact Person</label>
          <input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="input-field" placeholder="Jane Doe" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="contact@supplier.com" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="+1 555 000 0000" />
        </div>
      </div>
      <div>
        <label className="label">Address</label>
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" placeholder="123 Business St, City, State" />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary flex-1">{isLoading ? 'Saving...' : 'Save Supplier'}</button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

function OrderForm({ suppliers, onSave, onClose }: {
  suppliers: Supplier[];
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    supplierId: '', orderDate: format(new Date(), 'yyyy-MM-dd'),
    expectedDelivery: '', notes: '',
    items: [{ productName: '', quantity: '1', unitPrice: '0' }],
  });
  const [isLoading, setIsLoading] = useState(false);

  const addItem = () => setForm({ ...form, items: [...form.items, { productName: '', quantity: '1', unitPrice: '0' }] });
  const removeItem = (i: number) => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });
  const updateItem = (i: number, key: string, val: string) => {
    const items = [...form.items];
    items[i] = { ...items[i], [key]: val };
    setForm({ ...form, items });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.supplierId || !form.expectedDelivery) { toast.error('Supplier and expected delivery date required'); return; }
    setIsLoading(true);
    try {
      await onSave({
        ...form,
        items: form.items.map((item) => ({
          ...item, quantity: parseInt(item.quantity), unitPrice: parseFloat(item.unitPrice)
        })),
      });
    } finally { setIsLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Supplier *</label>
          <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="select-field">
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Expected Delivery *</label>
          <input type="date" value={form.expectedDelivery} onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })} className="input-field" />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Order Items</label>
          <button type="button" onClick={addItem} className="text-xs text-navy hover:underline">+ Add item</button>
        </div>
        <div className="space-y-2">
          {form.items.map((item, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 items-center">
              <input value={item.productName} onChange={(e) => updateItem(i, 'productName', e.target.value)}
                className="input-field col-span-2 py-2" placeholder="Product name" />
              <input type="number" value={item.quantity} onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                className="input-field py-2" placeholder="Qty" min="1" />
              <input type="number" value={item.unitPrice} onChange={(e) => updateItem(i, 'unitPrice', e.target.value)}
                className="input-field py-2" placeholder="Price" min="0" step="0.01" />
              {form.items.length > 1 && (
                <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600">
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="input-field resize-none" rows={2} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary flex-1">{isLoading ? 'Creating...' : 'Create Order'}</button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

export default function SupplyChainPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'orders' | 'suppliers'>('orders');
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [viewOrder, setViewOrder] = useState<PurchaseOrder | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [suppRes, ordRes] = await Promise.all([
        supplyChainApi.getSuppliers(),
        supplyChainApi.getOrders(search ? { search } : undefined),
      ]);
      setSuppliers(suppRes.data.data);
      setOrders(ordRes.data.data);
    } catch { toast.error('Failed to load supply chain data'); }
    finally { setIsLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchData, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchData, search]);

  const handleAddSupplier = async (data: Record<string, unknown>) => {
    await supplyChainApi.createSupplier(data);
    toast.success('Supplier added'); setShowAddSupplier(false); fetchData();
  };
  const handleAddOrder = async (data: Record<string, unknown>) => {
    await supplyChainApi.createOrder(data);
    toast.success('Purchase order created'); setShowAddOrder(false); fetchData();
  };
  const handleUpdateStatus = async (orderId: string, status: string) => {
    await supplyChainApi.updateOrderStatus(orderId, status);
    toast.success('Order status updated'); fetchData();
    if (viewOrder?.id === orderId) setViewOrder({ ...viewOrder, status: status as PurchaseOrder['status'] });
  };

  const stats = {
    totalOrders: orders.length,
    pending: orders.filter((o) => ['PLACED', 'PROCESSING'].includes(o.status)).length,
    inTransit: orders.filter((o) => ['DISPATCHED', 'IN_TRANSIT'].includes(o.status)).length,
    delayed: orders.filter((o) => o.status === 'DELAYED').length,
    delivered: orders.filter((o) => o.status === 'DELIVERED').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Supply Chain & Logistics</h1>
          <p className="text-secondary-text text-sm mt-1">Manage suppliers, purchase orders and shipments</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowAddSupplier(true)} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <Building2 size={16} /> Add Supplier
          </button>
          <button onClick={() => setShowAddOrder(true)} className="btn-primary flex items-center gap-2 text-sm py-2.5">
            <Plus size={16} /> New Order
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Orders', value: stats.totalOrders, color: 'bg-navy/10 text-navy' },
          { label: 'Pending', value: stats.pending, color: 'bg-blue-100 text-blue-600' },
          { label: 'In Transit', value: stats.inTransit, color: 'bg-indigo-100 text-indigo-600' },
          { label: 'Delayed', value: stats.delayed, color: 'bg-red-100 text-red-600' },
          { label: 'Delivered', value: stats.delivered, color: 'bg-navy/10 text-steel' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="card text-center py-4">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${s.color}`}>
              <Truck size={18} />
            </div>
            <div className="font-heading text-2xl font-bold text-primary-text"><AnimatedCounter value={s.value} /></div>
            <div className="text-xs text-secondary-text">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border border-soft-grey rounded-xl overflow-hidden w-fit">
        {(['orders', 'suppliers'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2.5 text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-navy text-white' : 'bg-white text-secondary-text hover:bg-background'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 py-2.5" placeholder={tab === 'orders' ? 'Search orders...' : 'Search suppliers...'} />
        </div>
      </div>

      {/* Orders */}
      {tab === 'orders' && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background border-b border-soft-grey">
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Supplier</th>
                  <th className="table-th">Order Date</th>
                  <th className="table-th">Expected</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Progress</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={8} />) :
                  orders.length === 0 ? (
                    <tr><td colSpan={8}>
                      <EmptyState icon={Truck} title="No orders yet"
                        description="Create your first purchase order to start tracking shipments."
                        action={{ label: 'Create Order', onClick: () => setShowAddOrder(true) }} />
                    </td></tr>
                  ) : orders.map((order) => {
                    const isDelayed = order.status === 'DELAYED' || (new Date(order.expectedDelivery) < new Date() && !['DELIVERED', 'CANCELLED'].includes(order.status));
                    return (
                      <tr key={order.id} className={`table-row ${isDelayed ? 'bg-red-50/40' : ''}`}>
                        <td className="table-td font-mono text-xs font-semibold">{order.orderId}</td>
                        <td className="table-td">
                          <div className="flex items-center gap-2">
                            <Building2 size={14} className="text-secondary-text" />
                            {order.supplierName}
                          </div>
                        </td>
                        <td className="table-td text-xs text-secondary-text">{format(new Date(order.orderDate), 'MMM d, yyyy')}</td>
                        <td className="table-td">
                          <span className={`text-xs font-medium ${isDelayed && order.status !== 'DELIVERED' ? 'text-red-500' : 'text-secondary-text'}`}>
                            {isDelayed && order.status !== 'DELIVERED' ? '⚠ ' : ''}
                            {format(new Date(order.expectedDelivery), 'MMM d, yyyy')}
                          </span>
                        </td>
                        <td className="table-td"><StatusBadge status={order.status} type="order" /></td>
                        <td className="table-td">
                          {!['CANCELLED', 'DELAYED'].includes(order.status) && (
                            <ShipmentProgress status={order.status} />
                          )}
                        </td>
                        <td className="table-td font-semibold">${order.totalAmount.toFixed(2)}</td>
                        <td className="table-td">
                          <button onClick={() => setViewOrder(order)}
                            className="p-1.5 rounded-lg hover:bg-soft-grey text-secondary-text"><Eye size={14} /></button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Suppliers */}
      {tab === 'suppliers' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse"><div className="h-24 bg-soft-grey rounded-xl" /></div>
            ))
          ) : suppliers.length === 0 ? (
            <div className="col-span-3">
              <EmptyState icon={Building2} title="No suppliers yet"
                description="Add your first supplier to manage purchase orders."
                action={{ label: 'Add Supplier', onClick: () => setShowAddSupplier(true) }} />
            </div>
          ) : suppliers.map((supplier) => (
            <motion.div key={supplier.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-navy/10 flex items-center justify-center">
                  <Building2 size={18} className="text-steel" />
                </div>
                <StatusBadge status={supplier.status} type="employee" />
              </div>
              <h3 className="font-semibold text-primary-text mb-1">{supplier.name}</h3>
              {supplier.contactName && <p className="text-xs text-secondary-text mb-1">{supplier.contactName}</p>}
              {supplier.email && <p className="text-xs text-secondary-text">{supplier.email}</p>}
              {supplier.phone && <p className="text-xs text-secondary-text">{supplier.phone}</p>}
              {supplier.address && <p className="text-xs text-secondary-text mt-1 truncate">{supplier.address}</p>}
            </motion.div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title="Order Details" size="lg">
        {viewOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-lg font-bold text-primary-text">{viewOrder.orderId}</div>
                <div className="text-secondary-text">{viewOrder.supplierName}</div>
              </div>
              <StatusBadge status={viewOrder.status} type="order" />
            </div>

            {!['CANCELLED', 'DELAYED'].includes(viewOrder.status) && (
              <div className="bg-background rounded-xl p-4">
                <div className="text-xs text-secondary-text mb-3">Shipment Progress</div>
                <ShipmentProgress status={viewOrder.status} />
                <div className="flex justify-between mt-2">
                  {STATUS_STEPS.map((s) => (
                    <div key={s} className="text-[10px] text-secondary-text text-center" style={{ width: '20%' }}>
                      {s.replace('_', ' ')}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Order Date', value: format(new Date(viewOrder.orderDate), 'MMM d, yyyy') },
                { label: 'Expected Delivery', value: format(new Date(viewOrder.expectedDelivery), 'MMM d, yyyy') },
                { label: 'Total Amount', value: `$${viewOrder.totalAmount.toFixed(2)}` },
                { label: 'Items', value: `${viewOrder.items?.length || 0} products` },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-3">
                  <div className="text-xs text-secondary-text mb-0.5">{item.label}</div>
                  <div className="text-sm font-semibold text-primary-text">{item.value}</div>
                </div>
              ))}
            </div>

            {viewOrder.items && viewOrder.items.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-secondary-text mb-2">ORDER ITEMS</div>
                <div className="space-y-2">
                  {viewOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-background rounded-xl">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-secondary-text" />
                        <span className="text-sm font-medium text-primary-text">{item.productName}</span>
                      </div>
                      <div className="text-sm text-secondary-text">
                        {item.quantity} × ${item.unitPrice.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Update */}
            {!['DELIVERED', 'CANCELLED'].includes(viewOrder.status) && (
              <div className="border-t border-soft-grey pt-4">
                <div className="text-xs font-semibold text-secondary-text mb-3">UPDATE STATUS</div>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.filter((s) => s !== viewOrder.status).map((s) => (
                    <button key={s} onClick={() => handleUpdateStatus(viewOrder.id, s)}
                      className="px-3 py-1.5 text-xs font-medium bg-background border border-soft-grey rounded-lg hover:border-navy hover:text-navy transition-colors flex items-center gap-1">
                      <ChevronRight size={12} /> {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {viewOrder.status === 'DELAYED' && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
                <AlertTriangle size={16} className="text-red-500" />
                <div className="text-sm text-red-600">This order is delayed past its expected delivery date.</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal isOpen={showAddSupplier} onClose={() => setShowAddSupplier(false)} title="Add Supplier">
        <SupplierForm onSave={handleAddSupplier} onClose={() => setShowAddSupplier(false)} />
      </Modal>
      <Modal isOpen={showAddOrder} onClose={() => setShowAddOrder(false)} title="Create Purchase Order" size="lg">
        <OrderForm suppliers={suppliers} onSave={handleAddOrder} onClose={() => setShowAddOrder(false)} />
      </Modal>
    </div>
  );
}
