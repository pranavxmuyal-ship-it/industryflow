import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, Users, UserCheck, Truck, Bell,
  BarChart3, ClipboardList, Settings, ChevronLeft, ChevronRight, X, Zap
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';

const navItems = [
  { path: '/app/overview', label: 'Overview', icon: LayoutDashboard },
  { path: '/app/inventory', label: 'Inventory', icon: Package },
  { path: '/app/customers', label: 'Customers', icon: Users },
  { path: '/app/employees', label: 'Employees', icon: UserCheck },
  { path: '/app/supply-chain', label: 'Supply Chain', icon: Truck },
  { path: '/app/notifications', label: 'Notifications', icon: Bell },
  { path: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/app/activity', label: 'Activity Logs', icon: ClipboardList },
  { path: '/app/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onMobileClose }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center justify-between p-5 border-b border-soft-grey/50 ${collapsed ? 'px-3 justify-center' : ''}`}>
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center shadow-purple">
                <Zap size={16} className="text-white" fill="white" />
              </div>
              <div>
                <div className="font-heading font-bold text-primary-text text-base">IndustryFlow</div>
                <div className="text-xs text-secondary-text">Operations Platform</div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center shadow-purple"
            >
              <Zap size={16} className="text-white" fill="white" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg hover:bg-soft-grey transition-colors text-secondary-text"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Mobile close */}
        <button
          onClick={onMobileClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-soft-grey transition-colors text-secondary-text"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto no-scrollbar">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const isNotifications = item.path === '/app/notifications';

            return (
              <Link key={item.path} to={item.path} onClick={onMobileClose}>
                <motion.div
                  whileHover={{ x: collapsed ? 0 : 2 }}
                  whileTap={{ scale: 0.98 }}
                  className={isActive ? 'sidebar-item-active' : 'sidebar-item'}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="relative flex-shrink-0">
                    <Icon size={18} />
                    {isNotifications && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </div>
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User info */}
      {!collapsed && user && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 border-t border-soft-grey/50"
        >
          <div className="flex items-center gap-3 p-3 rounded-xl bg-background">
            <div className="w-8 h-8 rounded-full bg-navy/20 flex items-center justify-center">
              <span className="text-sm font-semibold text-navy">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-primary-text truncate">{user.name}</div>
              <div className="text-xs text-secondary-text">{user.role}</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col bg-white border-r border-soft-grey flex-shrink-0 overflow-hidden"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-0 top-0 bottom-0 w-72 bg-white border-r border-soft-grey z-40 lg:hidden flex flex-col"
          >
            {sidebarContent}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
