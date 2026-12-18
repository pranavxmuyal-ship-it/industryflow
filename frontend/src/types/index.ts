// === AUTH & USER ===
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF';
  businessId: string;
  businessName: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  industry: string;
  location: string;
  ownerName: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// === INVENTORY ===
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description?: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  supplierId?: string;
  supplierName?: string;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  productName: string;
  type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT';
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  userId: string;
  userName: string;
  createdAt: string;
}

// === CUSTOMERS ===
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  category: 'RETAIL' | 'WHOLESALE' | 'CORPORATE' | 'VIP';
  leadStatus: 'NEW_LEAD' | 'CONTACTED' | 'INTERESTED' | 'CONVERTED' | 'INACTIVE';
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  lastInteraction?: string;
  nextFollowUp?: string;
  notes?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerInteraction {
  id: string;
  customerId: string;
  type: 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE';
  notes: string;
  userId: string;
  userName: string;
  createdAt: string;
}

// === EMPLOYEES ===
export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  department: string;
  designation: string;
  email: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  businessId: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
  notes?: string;
  businessId: string;
  createdAt: string;
}

// === SUPPLY CHAIN ===
export interface Supplier {
  id: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: 'ACTIVE' | 'INACTIVE';
  businessId: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  orderId: string;
  supplierId: string;
  supplierName: string;
  status: 'PLACED' | 'PROCESSING' | 'DISPATCHED' | 'IN_TRANSIT' | 'DELIVERED' | 'DELAYED' | 'CANCELLED';
  orderDate: string;
  expectedDelivery: string;
  actualDelivery?: string;
  totalAmount: number;
  notes?: string;
  items: OrderItem[];
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

// === NOTIFICATIONS ===
export interface Notification {
  id: string;
  type: 'STOCK_LOW' | 'STOCK_UPDATED' | 'ORDER_DELAYED' | 'ORDER_STATUS_CHANGED' | 
        'CUSTOMER_FOLLOWUP_OVERDUE' | 'ATTENDANCE_EXCEPTION' | 'SYSTEM';
  priority: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  relatedId?: string;
  relatedType?: string;
  isRead: boolean;
  isResolved: boolean;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

// === ACTIVITY LOG ===
export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId: string;
  previousValue?: string;
  newValue?: string;
  description: string;
  businessId: string;
  createdAt: string;
}

// === DASHBOARD ===
export interface DashboardKPIs {
  totalProducts: number;
  totalInventoryValue: number;
  lowStockItems: number;
  totalCustomers: number;
  employeesPresent: number;
  employeesAbsent: number;
  pendingOrders: number;
  delayedShipments: number;
}

export interface DashboardData {
  kpis: DashboardKPIs;
  recentActivity: ActivityLog[];
  criticalAlerts: Notification[];
  lowStockProducts: Product[];
  pendingFollowUps: Customer[];
  recentOrders: PurchaseOrder[];
}

// === API RESPONSES ===
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// === REAL-TIME EVENTS ===
export interface RealtimeEvent {
  type: string;
  businessId: string;
  payload: Record<string, unknown>;
  timestamp: string;
}
