import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Users, Phone, Mail, Edit3, Eye, ChevronRight,
  X, ArrowRight, MessageSquare, Calendar
} from 'lucide-react';
import { customersApi } from '../services/api';
import { Customer } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import { TableRowSkeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const LEAD_STAGES = ['NEW_LEAD', 'CONTACTED', 'INTERESTED', 'CONVERTED', 'INACTIVE'];
const CATEGORIES = ['RETAIL', 'WHOLESALE', 'CORPORATE', 'VIP'];

function CustomerForm({ initial, onSave, onClose }: {
  initial?: Partial<Customer>;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || '', email: initial?.email || '',
    phone: initial?.phone || '', company: initial?.company || '',
    category: initial?.category || 'RETAIL', leadStatus: initial?.leadStatus || 'NEW_LEAD',
    nextFollowUp: initial?.nextFollowUp?.split('T')[0] || '', notes: initial?.notes || '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Customer name is required'); return; }
    if (!form.email.trim()) { toast.error('Email is required'); return; }
    setIsLoading(true);
    try { await onSave(form); } finally { setIsLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Customer Name *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field" placeholder="John Smith" required />
        </div>
        <div>
          <label className="label">Company</label>
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="input-field" placeholder="Acme Corp" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Email *</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field" placeholder="john@acme.com" required />
        </div>
        <div>
          <label className="label">Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-field" placeholder="+1 555 000 0000" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="select-field">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Lead Status</label>
          <select value={form.leadStatus} onChange={(e) => setForm({ ...form, leadStatus: e.target.value })}
            className="select-field">
            {LEAD_STAGES.map((s) => <option key={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Next Follow-up Date</label>
        <input type="date" value={form.nextFollowUp} onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })}
          className="input-field" />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="input-field resize-none" rows={2} placeholder="Any notes about this customer..." />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary flex-1">
          {isLoading ? 'Saving...' : initial?.id ? 'Update Customer' : 'Add Customer'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

function PipelineView({ customers, onUpdateStatus }: {
  customers: Customer[];
  onUpdateStatus: (id: string, status: string) => void;
}) {
  const stages = ['NEW_LEAD', 'CONTACTED', 'INTERESTED', 'CONVERTED'];
  const stageLabels: Record<string, string> = {
    NEW_LEAD: 'New Lead', CONTACTED: 'Contacted', INTERESTED: 'Interested', CONVERTED: 'Converted'
  };
  const stageColors: Record<string, string> = {
    NEW_LEAD: 'bg-blue-50 border-blue-100', CONTACTED: 'bg-navy/5 border-navy/10',
    INTERESTED: 'bg-amber-50 border-amber-100', CONVERTED: 'bg-green-50 border-green-100',
  };

  return (
    <div className="grid grid-cols-4 gap-4 overflow-x-auto pb-2">
      {stages.map((stage) => {
        const stageCusts = customers.filter((c) => c.leadStatus === stage);
        return (
          <div key={stage} className={`rounded-xl p-3 border min-h-32 ${stageColors[stage]}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-secondary-text uppercase tracking-wide">{stageLabels[stage]}</span>
              <span className="badge-secondary text-xs">{stageCusts.length}</span>
            </div>
            <div className="space-y-2">
              {stageCusts.map((customer) => (
                <motion.div key={customer.id} layout
                  className="bg-white rounded-lg p-2.5 border border-soft-grey shadow-card text-xs">
                  <div className="font-semibold text-primary-text">{customer.name}</div>
                  {customer.company && <div className="text-secondary-text truncate">{customer.company}</div>}
                  {stage !== 'CONVERTED' && (
                    <button
                      onClick={() => {
                        const nextIdx = stages.indexOf(stage) + 1;
                        if (nextIdx < stages.length) onUpdateStatus(customer.id, stages[nextIdx]);
                      }}
                      className="mt-1.5 flex items-center gap-1 text-navy hover:underline"
                    >
                      Move to {stageLabels[stages[stages.indexOf(stage) + 1]]}
                      <ChevronRight size={10} />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'table' | 'pipeline'>('table');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [interactionNote, setInteractionNote] = useState('');
  const [interactionType, setInteractionType] = useState('NOTE');

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      const res = await customersApi.getCustomers(params);
      setCustomers(res.data.data);
    } catch { toast.error('Failed to load customers'); }
    finally { setIsLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchCustomers, search]);

  const handleAdd = async (data: Record<string, unknown>) => {
    await customersApi.createCustomer(data);
    toast.success('Customer added'); setShowAddModal(false); fetchCustomers();
  };
  const handleUpdate = async (data: Record<string, unknown>) => {
    if (!editCustomer) return;
    await customersApi.updateCustomer(editCustomer.id, data);
    toast.success('Customer updated'); setEditCustomer(null); fetchCustomers();
  };
  const handleUpdateStatus = async (id: string, status: string) => {
    await customersApi.updateLeadStatus(id, status);
    toast.success('Lead status updated'); fetchCustomers();
  };
  const handleAddInteraction = async () => {
    if (!viewCustomer || !interactionNote.trim()) { toast.error('Enter interaction notes'); return; }
    await customersApi.addInteraction(viewCustomer.id, { type: interactionType, notes: interactionNote });
    toast.success('Interaction recorded'); setInteractionNote(''); fetchCustomers();
  };

  const stats = {
    total: customers.length,
    newLeads: customers.filter((c) => c.leadStatus === 'NEW_LEAD').length,
    converted: customers.filter((c) => c.leadStatus === 'CONVERTED').length,
    overdueFollowUp: customers.filter((c) => c.nextFollowUp && new Date(c.nextFollowUp) < new Date() && c.leadStatus !== 'CONVERTED').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Customer Relationships</h1>
          <p className="text-secondary-text text-sm mt-1">Manage leads, interactions and follow-ups</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2 text-sm py-2.5">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: stats.total, color: 'text-navy bg-navy/10' },
          { label: 'New Leads', value: stats.newLeads, color: 'text-blue-600 bg-blue-100' },
          { label: 'Converted', value: stats.converted, color: 'text-steel bg-steel/10' },
          { label: 'Overdue Follow-ups', value: stats.overdueFollowUp, color: 'text-amber-600 bg-amber-100' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="card text-center py-4">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${s.color}`}>
              <Users size={18} />
            </div>
            <div className="font-heading text-2xl font-bold text-primary-text"><AnimatedCounter value={s.value} /></div>
            <div className="text-xs text-secondary-text">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Controls */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5" placeholder="Search customers..." />
          </div>
          {search && <button onClick={() => setSearch('')} className="text-secondary-text hover:text-primary-text"><X size={14} /></button>}
          <div className="flex border border-soft-grey rounded-xl overflow-hidden">
            {(['table', 'pipeline'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors ${view === v ? 'bg-navy text-white' : 'bg-white text-secondary-text hover:bg-background'}`}>
                {v === 'table' ? 'Table' : 'Pipeline'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pipeline view */}
      {view === 'pipeline' && (
        <div className="card">
          <h3 className="font-heading font-bold text-primary-text mb-4">Lead Pipeline</h3>
          <PipelineView customers={customers} onUpdateStatus={handleUpdateStatus} />
        </div>
      )}

      {/* Table */}
      {view === 'table' && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background border-b border-soft-grey">
                <tr>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Contact</th>
                  <th className="table-th">Category</th>
                  <th className="table-th">Lead Status</th>
                  <th className="table-th">Last Interaction</th>
                  <th className="table-th">Next Follow-up</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />) :
                  customers.length === 0 ? (
                    <tr><td colSpan={7}>
                      <EmptyState icon={Users} title="No customers yet"
                        description="Start adding customers to manage your relationships."
                        action={{ label: 'Add Customer', onClick: () => setShowAddModal(true) }} />
                    </td></tr>
                  ) : customers.map((c) => {
                    const isOverdue = c.nextFollowUp && new Date(c.nextFollowUp) < new Date() && c.leadStatus !== 'CONVERTED';
                    return (
                      <tr key={c.id} className={`table-row ${isOverdue ? 'bg-amber-50/40' : ''}`}>
                        <td className="table-td">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-navy/15 flex items-center justify-center">
                              <span className="text-xs font-bold text-navy">{c.name.charAt(0)}</span>
                            </div>
                            <div>
                              <div className="font-medium text-primary-text">{c.name}</div>
                              {c.company && <div className="text-xs text-secondary-text">{c.company}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="table-td">
                          <div className="flex flex-col gap-1">
                            <span className="flex items-center gap-1 text-xs"><Mail size={11} className="text-secondary-text" />{c.email}</span>
                            {c.phone && <span className="flex items-center gap-1 text-xs"><Phone size={11} className="text-secondary-text" />{c.phone}</span>}
                          </div>
                        </td>
                        <td className="table-td"><span className="badge-secondary">{c.category}</span></td>
                        <td className="table-td"><StatusBadge status={c.leadStatus} type="lead" /></td>
                        <td className="table-td text-xs text-secondary-text">
                          {c.lastInteraction ? format(new Date(c.lastInteraction), 'MMM d') : '—'}
                        </td>
                        <td className="table-td">
                          {c.nextFollowUp ? (
                            <span className={`text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-secondary-text'}`}>
                              {isOverdue ? '⚠ ' : ''}{format(new Date(c.nextFollowUp), 'MMM d, yyyy')}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="table-td">
                          <div className="flex gap-1">
                            <button onClick={() => setViewCustomer(c)}
                              className="p-1.5 rounded-lg hover:bg-soft-grey text-secondary-text" title="View"><Eye size={14} /></button>
                            <button onClick={() => setEditCustomer(c)}
                              className="p-1.5 rounded-lg hover:bg-soft-grey text-secondary-text" title="Edit"><Edit3 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Customer">
        <CustomerForm onSave={handleAdd} onClose={() => setShowAddModal(false)} />
      </Modal>
      <Modal isOpen={!!editCustomer} onClose={() => setEditCustomer(null)} title="Edit Customer">
        {editCustomer && <CustomerForm initial={editCustomer} onSave={handleUpdate} onClose={() => setEditCustomer(null)} />}
      </Modal>
      <Modal isOpen={!!viewCustomer} onClose={() => setViewCustomer(null)} title="Customer Profile" size="lg">
        {viewCustomer && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-navy/15 flex items-center justify-center">
                <span className="text-xl font-bold text-navy">{viewCustomer.name.charAt(0)}</span>
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-primary-text">{viewCustomer.name}</h3>
                {viewCustomer.company && <p className="text-secondary-text">{viewCustomer.company}</p>}
                <StatusBadge status={viewCustomer.leadStatus} type="lead" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Email', value: viewCustomer.email },
                { label: 'Phone', value: viewCustomer.phone || '—' },
                { label: 'Category', value: viewCustomer.category },
                { label: 'Assigned to', value: viewCustomer.assignedEmployeeName || 'Unassigned' },
                { label: 'Next Follow-up', value: viewCustomer.nextFollowUp ? format(new Date(viewCustomer.nextFollowUp), 'MMM d, yyyy') : 'Not scheduled' },
                { label: 'Last Interaction', value: viewCustomer.lastInteraction ? format(new Date(viewCustomer.lastInteraction), 'MMM d, yyyy') : 'None' },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-3">
                  <div className="text-xs text-secondary-text mb-0.5">{item.label}</div>
                  <div className="text-sm font-semibold text-primary-text">{item.value}</div>
                </div>
              ))}
            </div>
            {viewCustomer.notes && (
              <div className="bg-background rounded-xl p-3">
                <div className="text-xs text-secondary-text mb-1">Notes</div>
                <div className="text-sm text-primary-text">{viewCustomer.notes}</div>
              </div>
            )}
            {/* Add interaction */}
            <div className="border-t border-soft-grey pt-4">
              <h4 className="font-semibold text-primary-text mb-3 flex items-center gap-2">
                <MessageSquare size={16} /> Log Interaction
              </h4>
              <div className="flex gap-2 mb-2">
                {['NOTE', 'CALL', 'EMAIL', 'MEETING'].map((t) => (
                  <button key={t} onClick={() => setInteractionType(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${interactionType === t ? 'bg-navy text-white' : 'bg-soft-grey text-secondary-text hover:bg-navy/10'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={interactionNote} onChange={(e) => setInteractionNote(e.target.value)}
                  className="input-field flex-1" placeholder="Describe the interaction..." />
                <button onClick={handleAddInteraction} className="btn-primary flex items-center gap-1 text-sm py-2.5 px-4">
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
            {/* Update lead status */}
            <div className="border-t border-soft-grey pt-4">
              <h4 className="font-semibold text-primary-text mb-3 flex items-center gap-2"><Calendar size={16} />Update Status</h4>
              <div className="flex flex-wrap gap-2">
                {LEAD_STAGES.map((s) => (
                  <button key={s} onClick={() => { handleUpdateStatus(viewCustomer.id, s); setViewCustomer({ ...viewCustomer, leadStatus: s as Customer['leadStatus'] }); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${viewCustomer.leadStatus === s ? 'bg-navy text-white' : 'bg-soft-grey text-secondary-text hover:bg-navy/10'}`}>
                    {s.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
