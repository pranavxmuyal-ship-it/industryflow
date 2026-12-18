import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Package, Users, UserCheck, Truck, X } from 'lucide-react';

const actions = [
  { icon: Package, label: 'Add Product', path: '/app/inventory', color: 'bg-navy' },
  { icon: Users, label: 'Add Customer', path: '/app/customers', color: 'bg-blue-500' },
  { icon: UserCheck, label: 'Record Attendance', path: '/app/employees', color: 'bg-navy' },
  { icon: Truck, label: 'Create Order', path: '/app/supply-chain', color: 'bg-amber-500' },
];

export default function QuickActionMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-end gap-2"
          >
            {actions.map((action, i) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => { navigate(action.path); setOpen(false); }}
                className="flex items-center gap-3 bg-white shadow-card-hover border border-soft-grey rounded-xl px-4 py-2.5 hover:border-navy/30 transition-all"
              >
                <span className="text-sm font-medium text-primary-text">{action.label}</span>
                <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center`}>
                  <action.icon size={15} className="text-white" />
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-navy rounded-full shadow-purple flex items-center justify-center text-white"
        animate={{ rotate: open ? 45 : 0 }}
        transition={{ duration: 0.2 }}
      >
        {open ? <X size={22} /> : <Plus size={22} />}
      </motion.button>
    </div>
  );
}
