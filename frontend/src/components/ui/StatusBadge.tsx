import { motion } from 'framer-motion';

interface StatusBadgeProps {
  status: string;
  type?: 'stock' | 'order' | 'lead' | 'attendance' | 'employee' | 'notification';
}

const stockConfig: Record<string, { label: string; className: string }> = {
  IN_STOCK: { label: 'In Stock', className: 'badge-success' },
  LOW_STOCK: { label: 'Low Stock', className: 'badge-warning' },
  OUT_OF_STOCK: { label: 'Out of Stock', className: 'badge-danger' },
};

const orderConfig: Record<string, { label: string; className: string }> = {
  PLACED: { label: 'Placed', className: 'badge-info' },
  PROCESSING: { label: 'Processing', className: 'badge-info' },
  DISPATCHED: { label: 'Dispatched', className: 'badge bg-blue-100 text-blue-700' },
  IN_TRANSIT: { label: 'In Transit', className: 'badge bg-indigo-100 text-indigo-700' },
  DELIVERED: { label: 'Delivered', className: 'badge-success' },
  DELAYED: { label: 'Delayed', className: 'badge-danger' },
  CANCELLED: { label: 'Cancelled', className: 'badge-secondary' },
};

const leadConfig: Record<string, { label: string; className: string }> = {
  NEW_LEAD: { label: 'New Lead', className: 'badge bg-blue-100 text-blue-700' },
  CONTACTED: { label: 'Contacted', className: 'badge-info' },
  INTERESTED: { label: 'Interested', className: 'badge bg-amber-100 text-amber-700' },
  CONVERTED: { label: 'Converted', className: 'badge-success' },
  INACTIVE: { label: 'Inactive', className: 'badge-secondary' },
};

const attendanceConfig: Record<string, { label: string; className: string }> = {
  PRESENT: { label: 'Present', className: 'badge-success' },
  ABSENT: { label: 'Absent', className: 'badge-danger' },
  LATE: { label: 'Late', className: 'badge-warning' },
  HALF_DAY: { label: 'Half Day', className: 'badge bg-orange-100 text-orange-700' },
};

const employeeConfig: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'badge-success' },
  INACTIVE: { label: 'Inactive', className: 'badge-secondary' },
  ON_LEAVE: { label: 'On Leave', className: 'badge-warning' },
};

const notificationConfig: Record<string, { label: string; className: string }> = {
  CRITICAL: { label: 'Critical', className: 'badge-danger' },
  WARNING: { label: 'Warning', className: 'badge-warning' },
  INFO: { label: 'Info', className: 'badge-info' },
};

const configMap = {
  stock: stockConfig,
  order: orderConfig,
  lead: leadConfig,
  attendance: attendanceConfig,
  employee: employeeConfig,
  notification: notificationConfig,
};

export default function StatusBadge({ status, type = 'stock' }: StatusBadgeProps) {
  const config = configMap[type]?.[status];
  if (!config) {
    return <span className="badge badge-secondary">{status}</span>;
  }

  return (
    <motion.span
      layout
      className={config.className}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      {config.label}
    </motion.span>
  );
}
