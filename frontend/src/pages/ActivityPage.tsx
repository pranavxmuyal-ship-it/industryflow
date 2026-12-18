import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, ClipboardList, Clock, X } from 'lucide-react';
import { activityApi } from '../services/api';
import { ActivityLog } from '../types';
import { Skeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import { format, isToday, isYesterday } from 'date-fns';

function groupByDate(logs: ActivityLog[]) {
  const groups: Record<string, ActivityLog[]> = {};
  logs.forEach((log) => {
    const d = new Date(log.createdAt);
    const key = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'MMMM d, yyyy');
    if (!groups[key]) groups[key] = [];
    groups[key].push(log);
  });
  return groups;
}

const entityColors: Record<string, string> = {
  Product: 'bg-navy/10 text-navy',
  Customer: 'bg-blue-100 text-blue-700',
  Employee: 'bg-navy/10 text-steel',
  Order: 'bg-amber-100 text-amber-700',
  Attendance: 'bg-steel/10 text-steel',
  Supplier: 'bg-indigo-100 text-indigo-700',
  Notification: 'bg-red-100 text-red-600',
};

export default function ActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('');

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (entityFilter) params.entity = entityFilter;
      const res = await activityApi.getLogs(params);
      setLogs(res.data.data);
    } catch { console.error('Failed to load activity'); }
    finally { setIsLoading(false); }
  }, [search, entityFilter]);

  useEffect(() => {
    const t = setTimeout(fetchLogs, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchLogs, search]);

  const grouped = groupByDate(logs);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-primary-text">Activity Log</h1>
        <p className="text-secondary-text text-sm mt-1">Complete audit trail of all business operations</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5" placeholder="Search activity..." />
          </div>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="select-field py-2.5 min-w-36">
            <option value="">All Modules</option>
            {Object.keys(entityColors).map((e) => <option key={e}>{e}</option>)}
          </select>
          {(search || entityFilter) && (
            <button onClick={() => { setSearch(''); setEntityFilter(''); }} className="text-secondary-text hover:text-primary-text">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card flex items-start gap-4">
              <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No activity recorded"
          description="All business operations will appear here as an audit trail." />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([date, dateLogs]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-4">
                <div className="font-semibold text-sm text-secondary-text">{date}</div>
                <div className="flex-1 h-px bg-soft-grey" />
                <span className="badge-secondary text-xs">{dateLogs.length}</span>
              </div>
              <div className="space-y-2">
                {dateLogs.map((log, i) => (
                  <motion.div key={log.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="card flex items-start gap-4 py-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-navy/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-navy">
                        {log.userName?.charAt(0).toUpperCase() || '?'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <span className="text-sm font-semibold text-primary-text">{log.userName}</span>
                          <span className="text-sm text-secondary-text"> {log.description}</span>
                        </div>
                        <span className={`badge text-[10px] flex-shrink-0 ${entityColors[log.entity] || 'badge-secondary'}`}>
                          {log.entity}
                        </span>
                      </div>
                      {(log.previousValue || log.newValue) && (
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-secondary-text">
                          {log.previousValue && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded line-through">{log.previousValue}</span>}
                          {log.previousValue && log.newValue && <span>→</span>}
                          {log.newValue && <span className="bg-green-50 text-steel px-2 py-0.5 rounded">{log.newValue}</span>}
                        </div>
                      )}
                      <div className="flex items-center gap-1 mt-1.5 text-xs text-secondary-text">
                        <Clock size={10} />
                        {format(new Date(log.createdAt), 'h:mm a')}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
