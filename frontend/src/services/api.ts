import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage (non-sensitive: only the JWT, not password)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('if_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('if_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// === AUTH ===
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: Record<string, string>) =>
    api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
};

// === DASHBOARD ===
export const dashboardApi = {
  getKPIs: () => api.get('/dashboard/kpis'),
  getOverview: () => api.get('/dashboard/overview'),
};

// === INVENTORY ===
export const inventoryApi = {
  getProducts: (params?: Record<string, string>) =>
    api.get('/inventory/products', { params }),
  getProduct: (id: string) => api.get(`/inventory/products/${id}`),
  createProduct: (data: Record<string, unknown>) =>
    api.post('/inventory/products', data),
  updateProduct: (id: string, data: Record<string, unknown>) =>
    api.put(`/inventory/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/inventory/products/${id}`),
  stockIn: (productId: string, quantity: number, reason?: string) =>
    api.post(`/inventory/products/${productId}/stock-in`, { quantity, reason }),
  stockOut: (productId: string, quantity: number, reason?: string) =>
    api.post(`/inventory/products/${productId}/stock-out`, { quantity, reason }),
  adjust: (productId: string, quantity: number, reason: string) =>
    api.post(`/inventory/products/${productId}/adjust`, { quantity, reason }),
  getTransactions: (productId?: string) =>
    api.get('/inventory/transactions', { params: productId ? { productId } : undefined }),
};

// === CUSTOMERS ===
export const customersApi = {
  getCustomers: (params?: Record<string, string>) =>
    api.get('/customers', { params }),
  getCustomer: (id: string) => api.get(`/customers/${id}`),
  createCustomer: (data: Record<string, unknown>) =>
    api.post('/customers', data),
  updateCustomer: (id: string, data: Record<string, unknown>) =>
    api.put(`/customers/${id}`, data),
  deleteCustomer: (id: string) => api.delete(`/customers/${id}`),
  updateLeadStatus: (id: string, status: string) =>
    api.patch(`/customers/${id}/lead-status`, { status }),
  addInteraction: (customerId: string, data: Record<string, unknown>) =>
    api.post(`/customers/${customerId}/interactions`, data),
  getInteractions: (customerId: string) =>
    api.get(`/customers/${customerId}/interactions`),
};

// === EMPLOYEES ===
export const employeesApi = {
  getEmployees: (params?: Record<string, string>) =>
    api.get('/employees', { params }),
  getEmployee: (id: string) => api.get(`/employees/${id}`),
  createEmployee: (data: Record<string, unknown>) =>
    api.post('/employees', data),
  updateEmployee: (id: string, data: Record<string, unknown>) =>
    api.put(`/employees/${id}`, data),
  getTodayAttendance: () => api.get('/employees/attendance/today'),
  getAttendance: (params?: Record<string, string>) =>
    api.get('/employees/attendance', { params }),
  checkIn: (employeeId: string) =>
    api.post(`/employees/${employeeId}/check-in`),
  checkOut: (employeeId: string) =>
    api.post(`/employees/${employeeId}/check-out`),
  markAbsent: (employeeId: string, date: string) =>
    api.post(`/employees/${employeeId}/mark-absent`, { date }),
};

// === SUPPLY CHAIN ===
export const supplyChainApi = {
  getSuppliers: (params?: Record<string, string>) =>
    api.get('/supply-chain/suppliers', { params }),
  createSupplier: (data: Record<string, unknown>) =>
    api.post('/supply-chain/suppliers', data),
  updateSupplier: (id: string, data: Record<string, unknown>) =>
    api.put(`/supply-chain/suppliers/${id}`, data),
  getOrders: (params?: Record<string, string>) =>
    api.get('/supply-chain/orders', { params }),
  getOrder: (id: string) => api.get(`/supply-chain/orders/${id}`),
  createOrder: (data: Record<string, unknown>) =>
    api.post('/supply-chain/orders', data),
  updateOrderStatus: (id: string, status: string) =>
    api.patch(`/supply-chain/orders/${id}/status`, { status }),
};

// === NOTIFICATIONS ===
export const notificationsApi = {
  getNotifications: (params?: Record<string, string>) =>
    api.get('/notifications', { params }),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/mark-all-read'),
  resolve: (id: string) => api.patch(`/notifications/${id}/resolve`),
};

// === ANALYTICS ===
export const analyticsApi = {
  getInventoryReport: (params?: Record<string, string>) =>
    api.get('/analytics/inventory', { params }),
  getAttendanceReport: (params?: Record<string, string>) =>
    api.get('/analytics/attendance', { params }),
  getCustomerReport: (params?: Record<string, string>) =>
    api.get('/analytics/customers', { params }),
  getSupplyChainReport: (params?: Record<string, string>) =>
    api.get('/analytics/supply-chain', { params }),
};

// === ACTIVITY LOGS ===
export const activityApi = {
  getLogs: (params?: Record<string, string>) =>
    api.get('/activity', { params }),
};

// === SEARCH ===
export const searchApi = {
  globalSearch: (query: string) =>
    api.get('/search', { params: { q: query } }),
};

export default api;
