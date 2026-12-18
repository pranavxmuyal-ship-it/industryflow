import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle2, AlertTriangle, Info, X, Check, Filter } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { useState } from 'react';
import { format } from 'date-fns';
import EmptyState from '../components/ui/EmptyState';

const priorityConfig = {
  CRITICAL: { icon: AlertTriangle, bg: 'bg-red-50 border-red-100', text: 'text-red-600', badge: 'bg-red-100 text-red-600' },
  WARNING: { icon: AlertTriangle, bg: 'bg-amber-50 border-amber-100', text: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
  INFO: { icon: Info, bg: 'bg-blue-50 border-blue-100', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
};

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, resolve } = useNotificationStore();
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'UNREAD'>('ALL');

  const filtered = notifications.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'UNREAD') return !n.isRead;
    return n.priority === filter;
  });

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary-text">Notifications</h1>
          <p className="text-secondary-text text-sm mt-1">
            {unread > 0 ? `${unread} unread alert${unread > 1 ? 's' : ''}` : 'All caught up'}
          </p>
        </div>
        {unread > 0 && (
          <button onClick={() => markAllRead()} className="btn-secondary text-sm py-2.5 flex items-center gap-2">
            <Check size={16} /> Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={14} className="text-secondary-text" />
          {(['ALL', 'UNREAD', 'CRITICAL', 'WARNING', 'INFO'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === f ? 'bg-navy text-white' : 'bg-background text-secondary-text hover:bg-navy/10'
              }`}>
              {f}
              {f === 'UNREAD' && unread > 0 && (
                <span className="ml-1 bg-red-500 text-white w-4 h-4 rounded-full text-[9px] inline-flex items-center justify-center">{unread}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Notification list */}
      <div className="space-y-3">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications"
              description="You'll see alerts for low stock, delayed orders and other business events here." />
          ) : (
            filtered.map((notification) => {
              const cfg = priorityConfig[notification.priority];
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${cfg.bg}
                    ${!notification.isRead ? 'shadow-card' : 'opacity-70'}
                    ${notification.isResolved ? 'opacity-50' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.badge}`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-primary-text">{notification.title}</span>
                          <span className={`badge text-[10px] ${cfg.badge}`}>{notification.priority}</span>
                          {!notification.isRead && <span className="w-2 h-2 rounded-full bg-navy flex-shrink-0" />}
                          {notification.isResolved && <span className="badge badge-success text-[10px]">Resolved</span>}
                        </div>
                        <p className="text-sm text-secondary-text mt-0.5">{notification.description}</p>
                        <div className="text-xs text-secondary-text mt-1">
                          {format(new Date(notification.createdAt), 'MMM d, yyyy h:mm a')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!notification.isRead && (
                          <button onClick={() => markRead(notification.id)}
                            className="p-1.5 rounded-lg hover:bg-white/60 transition-colors" title="Mark as read">
                            <Check size={14} className="text-secondary-text" />
                          </button>
                        )}
                        {!notification.isResolved && (
                          <button onClick={() => resolve(notification.id)}
                            className="p-1.5 rounded-lg hover:bg-white/60 transition-colors" title="Resolve">
                            <CheckCircle2 size={14} className="text-steel" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
