import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Download, Package, AlertTriangle, Filter,
  ArrowUpCircle, ArrowDownCircle, Edit3, Eye, X, ChevronDown
} from 'lucide-react';
import { inventoryApi } from '../services/api';
import { Product } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import { TableRowSkeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = ['Electronics', 'Apparel', 'Hardware', 'Food & Beverage', 'Office Supplies', 'Machinery', 'Other'];

function ProductForm({ initial, onSave, onClose }: {
  initial?: Partial<Product>;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || '', sku: initial?.sku || '', category: initial?.category || '',
    description: initial?.description || '', quantity: initial?.quantity?.toString() || '0',
    reorderLevel: initial?.reorderLevel?.toString() || '10',
    unitPrice: initial?.unitPrice?.toString() || '0',
    supplierId: initial?.supplierId || '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.category) errs.category = 'Category is required';
    if (parseFloat(form.quantity) < 0) errs.quantity = 'Quantity cannot be negative';
    if (parseFloat(form.unitPrice) < 0) errs.unitPrice = 'Price cannot be negative';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setIsLoading(true);
    try {
      await onSave({
        ...form,
        quantity: parseInt(form.quantity),
        reorderLevel: parseInt(form.reorderLevel),
        unitPrice: parseFloat(form.unitPrice),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Product Name *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={`input-field ${errors.name ? 'border-red-400' : ''}`} placeholder="Wireless Headphones" />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>
        <div>
          <label className="label">SKU *</label>
          <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}
            className={`input-field ${errors.sku ? 'border-red-400' : ''}`} placeholder="WH-001" />
          {errors.sku && <p className="mt-1 text-xs text-red-500">{errors.sku}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Category *</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            className={`select-field ${errors.category ? 'border-red-400' : ''}`}>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
        </div>
        <div>
          <label className="label">Unit Price ($)</label>
          <input type="number" step="0.01" min="0" value={form.unitPrice}
            onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
            className={`input-field ${errors.unitPrice ? 'border-red-400' : ''}`} />
          {errors.unitPrice && <p className="mt-1 text-xs text-red-500">{errors.unitPrice}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Initial Quantity</label>
          <input type="number" min="0" value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className={`input-field ${errors.quantity ? 'border-red-400' : ''}`} />
          {errors.quantity && <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>}
        </div>
        <div>
          <label className="label">Reorder Level</label>
          <input type="number" min="0" value={form.reorderLevel}
            onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
            className="input-field" />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field resize-none" rows={2} placeholder="Optional description..." />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary flex-1">
          {isLoading ? 'Saving...' : initial?.id ? 'Update Product' : 'Add Product'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

function StockModal({ product, type, onSave, onClose }: {
  product: Product;
  type: 'in' | 'out' | 'adjust';
  onSave: (qty: number, reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) { toast.error('Enter a valid quantity'); return; }
    if (type === 'out' && qty > product.quantity) {
      toast.error(`Cannot remove more than available stock (${product.quantity})`);
      return;
    }
    setIsLoading(true);
    try {
      await onSave(qty, reason);
    } finally {
      setIsLoading(false);
    }
  };

  const labels = {
    in: { title: 'Stock In', action: 'Add Stock', color: 'btn-success' },
    out: { title: 'Stock Out', action: 'Remove Stock', color: 'btn-primary' },
    adjust: { title: 'Stock Adjustment', action: 'Apply Adjustment', color: 'btn-primary' },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-background rounded-xl border border-soft-grey">
        <div className="text-sm font-semibold text-primary-text">{product.name}</div>
        <div className="text-xs text-secondary-text">Current stock: <strong>{product.quantity}</strong> units</div>
      </div>
      <div>
        <label className="label">
          {type === 'adjust' ? 'New Quantity' : 'Quantity'}
        </label>
        <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)}
          className="input-field" placeholder={type === 'adjust' ? 'Enter new total quantity' : 'Enter quantity'} />
      </div>
      <div>
        <label className="label">Reason {type !== 'in' && '*'}</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)}
          className="input-field" placeholder="e.g., New shipment received, Sale, Damaged goods..." />
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={isLoading} className={`${labels[type].color} flex-1`}>
          {isLoading ? 'Processing...' : labels[type].action}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [stockModal, setStockModal] = useState<{ product: Product; type: 'in' | 'out' | 'adjust' } | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (statusFilter) params.status = statusFilter;
      const response = await inventoryApi.getProducts(params);
      setProducts(response.data.data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchProducts, search]);

  const handleAddProduct = async (data: Record<string, unknown>) => {
    await inventoryApi.createProduct(data);
    toast.success('Product added successfully');
    setShowAddModal(false);
    fetchProducts();
  };

  const handleUpdateProduct = async (data: Record<string, unknown>) => {
    if (!editProduct) return;
    await inventoryApi.updateProduct(editProduct.id, data);
    toast.success('Product updated');
    setEditProduct(null);
    fetchProducts();
  };

  const handleStockIn = async (qty: number, reason: string) => {
    if (!stockModal) return;
    await inventoryApi.stockIn(stockModal.product.id, qty, reason);
    toast.success(`+${qty} units added to ${stockModal.product.name}`);
    setStockModal(null);
    fetchProducts();
  };

  const handleStockOut = async (qty: number, reason: string) => {
    if (!stockModal) return;
    await inventoryApi.stockOut(stockModal.product.id, qty, reason);
    toast.success(`${qty} units removed from ${stockModal.product.name}`);
    setStockModal(null);
    fetchProducts();
  };

  const handleAdjust = async (qty: number, reason: string) => {
    if (!stockModal) return;
    await inventoryApi.adjust(stockModal.product.id, qty, reason);
    toast.success('Stock adjusted');
    setStockModal(null);
    fetchProducts();
  };

  const handleExport = () => {
    const csv = [
      ['Name', 'SKU', 'Category', 'Quantity', 'Reorder Level', 'Unit Price', 'Status', 'Last Updated'].join(','),
      ...products.map((p) => [
        `"${p.name}"`, p.sku, p.category, p.quantity, p.reorderLevel,
        p.unitPrice, p.status, format(new Date(p.updatedAt), 'yyyy-MM-dd')
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'inventory.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported to CSV');
  };

  const stats = {
    total: products.length,
    inStock: products.filter((p) => p.status === 'IN_STOCK').length,
    lowStock: products.filter((p) => p.status === 'LOW_STOCK').length,
    outOfStock: products.filter((p) => p.status === 'OUT_OF_STOCK').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Inventory Management</h1>
          <p className="text-secondary-text text-sm mt-1">Track and manage your product stock levels</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2 text-sm py-2.5">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: stats.total, color: 'bg-navy/10 text-navy' },
          { label: 'In Stock', value: stats.inStock, color: 'bg-navy/10 text-steel' },
          { label: 'Low Stock', value: stats.lowStock, color: 'bg-amber-100 text-amber-700' },
          { label: 'Out of Stock', value: stats.outOfStock, color: 'bg-red-100 text-red-600' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="card text-center py-4">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${stat.color}`}>
              <Package size={18} />
            </div>
            <div className="font-heading text-2xl font-bold text-primary-text">
              <AnimatedCounter value={stat.value} />
            </div>
            <div className="text-xs text-secondary-text">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5" placeholder="Search products, SKU..." />
          </div>
          <div className="relative">
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
              className="select-field py-2.5 pr-8 min-w-40">
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text pointer-events-none" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field py-2.5 pr-8 min-w-36">
              <option value="">All Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text pointer-events-none" />
          </div>
          {(search || categoryFilter || statusFilter) && (
            <button onClick={() => { setSearch(''); setCategoryFilter(''); setStatusFilter(''); }}
              className="flex items-center gap-1 text-sm text-secondary-text hover:text-primary-text">
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background border-b border-soft-grey">
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">SKU</th>
                <th className="table-th">Category</th>
                <th className="table-th">Stock</th>
                <th className="table-th">Reorder</th>
                <th className="table-th">Unit Price</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={8} />)
              ) : products.length === 0 ? (
                <tr><td colSpan={8}>
                  <EmptyState icon={Package} title="No products found"
                    description="Add your first product to start tracking inventory."
                    action={{ label: 'Add Product', onClick: () => setShowAddModal(true) }} />
                </td></tr>
              ) : (
                products.map((product) => (
                  <motion.tr key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`table-row ${product.status === 'LOW_STOCK' ? 'bg-amber-50/50' : product.status === 'OUT_OF_STOCK' ? 'bg-red-50/50' : ''}`}
                  >
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-navy/10 flex items-center justify-center">
                          <Package size={14} className="text-navy" />
                        </div>
                        <div>
                          <div className="font-medium text-primary-text">{product.name}</div>
                          {product.supplierName && (
                            <div className="text-xs text-secondary-text">{product.supplierName}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="table-td font-mono text-xs">{product.sku}</td>
                    <td className="table-td">{product.category}</td>
                    <td className="table-td">
                      <div className="font-semibold text-primary-text">
                        <AnimatedCounter value={product.quantity} />
                      </div>
                    </td>
                    <td className="table-td text-secondary-text">{product.reorderLevel}</td>
                    <td className="table-td">${product.unitPrice.toFixed(2)}</td>
                    <td className="table-td">
                      <StatusBadge status={product.status} type="stock" />
                      {product.status === 'LOW_STOCK' && (
                        <AlertTriangle size={14} className="inline ml-1 text-amber-500" />
                      )}
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setViewProduct(product)}
                          className="p-1.5 rounded-lg hover:bg-soft-grey transition-colors text-secondary-text" title="View details">
                          <Eye size={14} />
                        </button>
                        <button onClick={() => setStockModal({ product, type: 'in' })}
                          className="p-1.5 rounded-lg hover:bg-green-50 transition-colors text-steel" title="Stock in">
                          <ArrowUpCircle size={14} />
                        </button>
                        <button onClick={() => setStockModal({ product, type: 'out' })}
                          className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-red-500" title="Stock out">
                          <ArrowDownCircle size={14} />
                        </button>
                        <button onClick={() => setEditProduct(product)}
                          className="p-1.5 rounded-lg hover:bg-soft-grey transition-colors text-secondary-text" title="Edit">
                          <Edit3 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Product">
        <ProductForm onSave={handleAddProduct} onClose={() => setShowAddModal(false)} />
      </Modal>

      <Modal isOpen={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product">
        {editProduct && (
          <ProductForm initial={editProduct} onSave={handleUpdateProduct} onClose={() => setEditProduct(null)} />
        )}
      </Modal>

      <Modal
        isOpen={!!stockModal}
        onClose={() => setStockModal(null)}
        title={stockModal?.type === 'in' ? 'Stock In' : stockModal?.type === 'out' ? 'Stock Out' : 'Stock Adjustment'}
      >
        {stockModal && (
          <StockModal
            product={stockModal.product}
            type={stockModal.type}
            onSave={stockModal.type === 'in' ? handleStockIn : stockModal.type === 'out' ? handleStockOut : handleAdjust}
            onClose={() => setStockModal(null)}
          />
        )}
      </Modal>

      {/* Product Detail Modal */}
      <Modal isOpen={!!viewProduct} onClose={() => setViewProduct(null)} title="Product Details" size="lg">
        {viewProduct && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Product Name', value: viewProduct.name },
                { label: 'SKU', value: viewProduct.sku },
                { label: 'Category', value: viewProduct.category },
                { label: 'Unit Price', value: `$${viewProduct.unitPrice.toFixed(2)}` },
                { label: 'Current Stock', value: `${viewProduct.quantity} units` },
                { label: 'Reorder Level', value: `${viewProduct.reorderLevel} units` },
                { label: 'Supplier', value: viewProduct.supplierName || 'Not assigned' },
                { label: 'Last Updated', value: format(new Date(viewProduct.updatedAt), 'MMM d, yyyy h:mm a') },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-3">
                  <div className="text-xs text-secondary-text mb-0.5">{item.label}</div>
                  <div className="text-sm font-semibold text-primary-text">{item.value}</div>
                </div>
              ))}
            </div>
            {viewProduct.description && (
              <div className="bg-background rounded-xl p-3">
                <div className="text-xs text-secondary-text mb-0.5">Description</div>
                <div className="text-sm text-primary-text">{viewProduct.description}</div>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setViewProduct(null); setStockModal({ product: viewProduct, type: 'in' }); }}
                className="btn-success flex items-center gap-2 flex-1">
                <ArrowUpCircle size={16} /> Stock In
              </button>
              <button onClick={() => { setViewProduct(null); setStockModal({ product: viewProduct, type: 'out' }); }}
                className="btn-primary flex items-center gap-2 flex-1">
                <ArrowDownCircle size={16} /> Stock Out
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
