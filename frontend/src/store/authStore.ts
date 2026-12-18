import { create } from 'zustand';
import { User } from '../types';
import { authApi } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: localStorage.getItem('if_token'),
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(email, password);
      const { token, user } = response.data.data;
      localStorage.setItem('if_token', token);
      connectSocket(token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      set({
        isLoading: false,
        error: error.response?.data?.error || 'Login failed. Check your credentials.',
      });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('if_token');
    disconnectSocket();
    set({ user: null, token: null, isAuthenticated: false });
    authApi.logout().catch(() => {});
  },

  checkAuth: async () => {
    const token = localStorage.getItem('if_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }
    set({ isLoading: true });
    try {
      const response = await authApi.me();
      const user = response.data.data;
      connectSocket(token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('if_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
