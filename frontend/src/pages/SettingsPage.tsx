import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Building2, Shield, Database, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'business', label: 'Business', icon: Building2 },
    { key: 'security', label: 'Security', icon: Shield },
    { key: 'demo', label: 'Demo Data', icon: Database },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-primary-text">Settings</h1>
        <p className="text-secondary-text text-sm mt-1">Manage your account and business preferences</p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <div className="card p-2">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === key ? 'bg-navy text-white' : 'text-secondary-text hover:bg-background'
                }`}>
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-5">
              <h2 className="font-heading font-bold text-primary-text">Profile Information</h2>
              <div className="flex items-center gap-4 p-4 bg-background rounded-xl border border-soft-grey">
                <div className="w-14 h-14 rounded-2xl bg-navy/15 flex items-center justify-center">
                  <span className="text-xl font-bold text-navy">{user?.name?.charAt(0)}</span>
                </div>
                <div>
                  <div className="font-semibold text-primary-text">{user?.name}</div>
                  <div className="text-sm text-secondary-text">{user?.email}</div>
                  <div className="mt-1"><span className="badge-info">{user?.role}</span></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <input defaultValue={user?.name} className="input-field" />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input defaultValue={user?.email} className="input-field" disabled />
                </div>
              </div>
              <button className="btn-primary" onClick={() => toast.success('Profile updated')}>
                Save Changes
              </button>
            </motion.div>
          )}

          {activeTab === 'business' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-5">
              <h2 className="font-heading font-bold text-primary-text">Business Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Business Name</label>
                  <input defaultValue={user?.businessName} className="input-field" />
                </div>
                <div>
                  <label className="label">Industry</label>
                  <input defaultValue="Retail & Distribution" className="input-field" />
                </div>
              </div>
              <button className="btn-primary" onClick={() => toast.success('Business info updated')}>
                Save Changes
              </button>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-5">
              <h2 className="font-heading font-bold text-primary-text">Security</h2>
              <div className="space-y-4">
                <div>
                  <label className="label">Current Password</label>
                  <input type="password" className="input-field" placeholder="Enter current password" />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <input type="password" className="input-field" placeholder="Min. 8 characters" />
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input type="password" className="input-field" placeholder="Repeat new password" />
                </div>
              </div>
              <button className="btn-primary" onClick={() => toast.success('Password updated')}>
                Update Password
              </button>
            </motion.div>
          )}

          {activeTab === 'demo' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-5">
              <h2 className="font-heading font-bold text-primary-text">Demo Data</h2>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                <span className="demo-badge flex-shrink-0 mt-0.5">DEMO</span>
                <p className="text-sm text-amber-700">
                  This workspace contains demo data for demonstration purposes.
                  Resetting will restore all sample business records to their default state.
                </p>
              </div>
              <div className="space-y-3">
                {[
                  { label: '20 Products', desc: 'Electronics, apparel, hardware and more' },
                  { label: '12 Customers', desc: 'Retail, wholesale and corporate customers' },
                  { label: '10 Employees', desc: 'Across sales, operations and warehouse' },
                  { label: '6 Suppliers', desc: 'Active supplier relationships' },
                  { label: '15 Purchase Orders', desc: 'Including delayed and completed orders' },
                  { label: 'Attendance records', desc: 'Last 30 days of attendance data' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-background rounded-xl border border-soft-grey">
                    <Zap size={14} className="text-navy flex-shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-primary-text">{item.label}</div>
                      <div className="text-xs text-secondary-text">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              {user?.role === 'ADMIN' && (
                <button
                  className="btn-secondary border-red-200 text-red-600 hover:border-red-400 hover:text-red-700"
                  onClick={() => toast.error('Demo reset is only available through the backend seed command.')}
                >
                  Reset Demo Data
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
