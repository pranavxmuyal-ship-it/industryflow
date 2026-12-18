import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, UserCheck, LogIn, LogOut, X, Edit3, Eye, Download
} from 'lucide-react';
import { employeesApi } from '../services/api';
import { Employee, Attendance } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import { TableRowSkeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const DEPARTMENTS = ['Sales', 'Operations', 'Warehouse', 'Finance', 'HR', 'IT', 'Management', 'Other'];

function EmployeeForm({ initial, onSave, onClose }: {
  initial?: Partial<Employee>;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || '', department: initial?.department || '',
    designation: initial?.designation || '', email: initial?.email || '',
    phone: initial?.phone || '', status: initial?.status || 'ACTIVE',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.department || !form.email.trim()) {
      toast.error('Name, department and email are required'); return;
    }
    setIsLoading(true);
    try { await onSave(form); } finally { setIsLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field" placeholder="Sarah Johnson" />
        </div>
        <div>
          <label className="label">Department *</label>
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="select-field">
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Designation</label>
          <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="input-field" placeholder="Sales Manager" />
        </div>
        <div>
          <label className="label">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="select-field">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="ON_LEAVE">On Leave</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Email *</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field" placeholder="sarah@company.com" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-field" placeholder="+1 555 000 0000" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary flex-1">
          {isLoading ? 'Saving...' : initial?.id ? 'Update Employee' : 'Add Employee'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [tab, setTab] = useState<'employees' | 'attendance'>('employees');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [viewEmployee, setViewEmployee] = useState<Employee | null>(null);

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      const res = await employeesApi.getEmployees(params);
      setEmployees(res.data.data);
    } catch { toast.error('Failed to load employees'); }
    finally { setIsLoading(false); }
  }, [search, deptFilter]);

  const fetchAttendance = useCallback(async () => {
    try {
      const res = await employeesApi.getTodayAttendance();
      setAttendance(res.data.data);
    } catch { console.error('Attendance fetch error'); }
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchEmployees, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchEmployees, search]);

  useEffect(() => { if (tab === 'attendance') fetchAttendance(); }, [tab, fetchAttendance]);

  const handleAdd = async (data: Record<string, unknown>) => {
    await employeesApi.createEmployee(data);
    toast.success('Employee added'); setShowAddModal(false); fetchEmployees();
  };
  const handleUpdate = async (data: Record<string, unknown>) => {
    if (!editEmployee) return;
    await employeesApi.updateEmployee(editEmployee.id, data);
    toast.success('Employee updated'); setEditEmployee(null); fetchEmployees();
  };
  const handleCheckIn = async (empId: string) => {
    await employeesApi.checkIn(empId);
    toast.success('Check-in recorded'); fetchAttendance();
  };
  const handleCheckOut = async (empId: string) => {
    await employeesApi.checkOut(empId);
    toast.success('Check-out recorded'); fetchAttendance();
  };
  const handleMarkAbsent = async (empId: string) => {
    await employeesApi.markAbsent(empId, format(new Date(), 'yyyy-MM-dd'));
    toast.success('Marked as absent'); fetchAttendance();
  };

  const handleExport = () => {
    const csv = [
      ['ID', 'Name', 'Department', 'Designation', 'Email', 'Status'].join(','),
      ...employees.map((e) => [e.employeeId, `"${e.name}"`, e.department, e.designation, e.email, e.status].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'employees.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported');
  };

  const stats = {
    total: employees.length,
    active: employees.filter((e) => e.status === 'ACTIVE').length,
    present: attendance.filter((a) => a.status === 'PRESENT').length,
    absent: attendance.filter((a) => a.status === 'ABSENT').length,
    late: attendance.filter((a) => a.status === 'LATE').length,
  };

  const getAttendanceForEmployee = (empId: string) =>
    attendance.find((a) => a.employeeId === empId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Employee Management</h1>
          <p className="text-secondary-text text-sm mt-1">Manage employees and track daily attendance</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <Download size={16} /> Export
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2 text-sm py-2.5">
            <Plus size={16} /> Add Employee
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'bg-navy/10 text-navy' },
          { label: 'Active', value: stats.active, color: 'bg-navy/10 text-steel' },
          { label: 'Present Today', value: stats.present, color: 'bg-steel/10 text-steel' },
          { label: 'Absent Today', value: stats.absent, color: 'bg-red-100 text-red-600' },
          { label: 'Late Today', value: stats.late, color: 'bg-amber-100 text-amber-700' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="card text-center py-4">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${s.color}`}>
              <UserCheck size={18} />
            </div>
            <div className="font-heading text-2xl font-bold text-primary-text"><AnimatedCounter value={s.value} /></div>
            <div className="text-xs text-secondary-text">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border border-soft-grey rounded-xl overflow-hidden w-fit">
        {(['employees', 'attendance'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2.5 text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-navy text-white' : 'bg-white text-secondary-text hover:bg-background'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5" placeholder="Search employees..." />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="select-field py-2.5 min-w-40">
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          {(search || deptFilter) && <button onClick={() => { setSearch(''); setDeptFilter(''); }} className="text-secondary-text hover:text-primary-text"><X size={16} /></button>}
        </div>
      </div>

      {/* Employees Tab */}
      {tab === 'employees' && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background border-b border-soft-grey">
                <tr>
                  <th className="table-th">Employee</th>
                  <th className="table-th">ID</th>
                  <th className="table-th">Department</th>
                  <th className="table-th">Designation</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Today's Attendance</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />) :
                  employees.length === 0 ? (
                    <tr><td colSpan={7}>
                      <EmptyState icon={UserCheck} title="No employees found"
                        description="Add your first employee to start tracking attendance."
                        action={{ label: 'Add Employee', onClick: () => setShowAddModal(true) }} />
                    </td></tr>
                  ) : employees.map((emp) => {
                    const att = getAttendanceForEmployee(emp.id);
                    return (
                      <tr key={emp.id} className="table-row">
                        <td className="table-td">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-navy/10 flex items-center justify-center">
                              <span className="text-xs font-bold text-steel">{emp.name.charAt(0)}</span>
                            </div>
                            <div>
                              <div className="font-medium text-primary-text">{emp.name}</div>
                              <div className="text-xs text-secondary-text">{emp.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="table-td font-mono text-xs">{emp.employeeId}</td>
                        <td className="table-td">{emp.department}</td>
                        <td className="table-td text-secondary-text text-xs">{emp.designation}</td>
                        <td className="table-td"><StatusBadge status={emp.status} type="employee" /></td>
                        <td className="table-td">
                          {att ? (
                            <div className="space-y-0.5">
                              <StatusBadge status={att.status} type="attendance" />
                              {att.checkIn && <div className="text-xs text-secondary-text">In: {format(new Date(att.checkIn), 'h:mm a')}</div>}
                              {att.checkOut && <div className="text-xs text-secondary-text">Out: {format(new Date(att.checkOut), 'h:mm a')}</div>}
                            </div>
                          ) : (
                            <span className="text-xs text-secondary-text">Not recorded</span>
                          )}
                        </td>
                        <td className="table-td">
                          <div className="flex gap-1">
                            <button onClick={() => setViewEmployee(emp)}
                              className="p-1.5 rounded-lg hover:bg-soft-grey text-secondary-text" title="View"><Eye size={14} /></button>
                            <button onClick={() => setEditEmployee(emp)}
                              className="p-1.5 rounded-lg hover:bg-soft-grey text-secondary-text" title="Edit"><Edit3 size={14} /></button>
                            {emp.status === 'ACTIVE' && !att && (
                              <button onClick={() => handleCheckIn(emp.id)}
                                className="p-1.5 rounded-lg hover:bg-green-50 text-steel" title="Check In"><LogIn size={14} /></button>
                            )}
                            {att && !att.checkOut && (
                              <button onClick={() => handleCheckOut(emp.id)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" title="Check Out"><LogOut size={14} /></button>
                            )}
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

      {/* Attendance Tab */}
      {tab === 'attendance' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-primary-text">Today's Attendance — {format(new Date(), 'EEEE, MMMM d')}</h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {employees.filter((e) => e.status === 'ACTIVE').map((emp) => {
              const att = getAttendanceForEmployee(emp.id);
              return (
                <motion.div key={emp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className={`p-4 rounded-xl border ${att?.status === 'PRESENT' ? 'bg-green-50 border-green-100' :
                    att?.status === 'ABSENT' ? 'bg-red-50 border-red-100' :
                    att?.status === 'LATE' ? 'bg-amber-50 border-amber-100' : 'bg-background border-soft-grey'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-text/10 flex items-center justify-center">
                        <span className="text-xs font-bold">{emp.name.charAt(0)}</span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-primary-text">{emp.name}</div>
                        <div className="text-xs text-secondary-text">{emp.department}</div>
                      </div>
                    </div>
                    {att && <StatusBadge status={att.status} type="attendance" />}
                  </div>
                  {att ? (
                    <div className="flex gap-2 text-xs text-secondary-text">
                      {att.checkIn && <span>In: {format(new Date(att.checkIn), 'h:mm a')}</span>}
                      {att.checkOut && <span>Out: {format(new Date(att.checkOut), 'h:mm a')}</span>}
                    </div>
                  ) : (
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleCheckIn(emp.id)}
                        className="flex-1 py-1.5 bg-navy text-white rounded-lg text-xs font-medium hover:bg-steel transition-colors flex items-center justify-center gap-1">
                        <LogIn size={12} /> Check In
                      </button>
                      <button onClick={() => handleMarkAbsent(emp.id)}
                        className="flex-1 py-1.5 bg-red-100 text-red-600 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors">
                        Mark Absent
                      </button>
                    </div>
                  )}
                  {att && !att.checkOut && (
                    <button onClick={() => handleCheckOut(emp.id)}
                      className="mt-2 w-full py-1.5 bg-soft-grey text-primary-text rounded-lg text-xs font-medium hover:bg-secondary-text/10 transition-colors flex items-center justify-center gap-1">
                      <LogOut size={12} /> Check Out
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Employee">
        <EmployeeForm onSave={handleAdd} onClose={() => setShowAddModal(false)} />
      </Modal>
      <Modal isOpen={!!editEmployee} onClose={() => setEditEmployee(null)} title="Edit Employee">
        {editEmployee && <EmployeeForm initial={editEmployee} onSave={handleUpdate} onClose={() => setEditEmployee(null)} />}
      </Modal>
      <Modal isOpen={!!viewEmployee} onClose={() => setViewEmployee(null)} title="Employee Profile">
        {viewEmployee && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-navy/10 flex items-center justify-center">
                <span className="text-xl font-bold text-steel">{viewEmployee.name.charAt(0)}</span>
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-primary-text">{viewEmployee.name}</h3>
                <p className="text-secondary-text">{viewEmployee.designation} · {viewEmployee.department}</p>
                <StatusBadge status={viewEmployee.status} type="employee" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Employee ID', value: viewEmployee.employeeId },
                { label: 'Email', value: viewEmployee.email },
                { label: 'Phone', value: viewEmployee.phone || '—' },
                { label: 'Department', value: viewEmployee.department },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-3">
                  <div className="text-xs text-secondary-text mb-0.5">{item.label}</div>
                  <div className="text-sm font-semibold text-primary-text">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
