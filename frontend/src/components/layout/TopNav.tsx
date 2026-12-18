import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell, Search, LogOut, User, Settings, ChevronDown, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { searchApi } from '../../services/api';
import { format } from 'date-fns';

interface TopNavProps {
  onMobileMenuToggle: () => void;
  sidebarCollapsed: boolean;
}

export default function TopNav({ onMobileMenuToggle }: TopNavProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ type: string; name: string; id: string }[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await searchApi.globalSearch(searchQuery);
        setSearchResults(response.data.data || []);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const routeMap: Record<string, string> = {
    product: '/app/inventory',
    customer: '/app/customers',
    employee: '/app/employees',
    order: '/app/supply-chain',
  };

  return (
    <header className="h-16 bg-white border-b border-soft-grey flex items-center px-6 gap-4 flex-shrink-0">
      {/* Mobile menu */}
      <button
        onClick={onMobileMenuToggle}
        className="lg:hidden p-2 rounded-xl hover:bg-soft-grey transition-colors text-secondary-text"
      >
        <Menu size={20} />
      </button>

      {/* Business name + date */}
      <div className="hidden md:flex flex-col">
        <div className="text-sm font-semibold text-primary-text">{user?.businessName}</div>
        <div className="text-xs text-secondary-text">{format(new Date(), 'EEEE, MMMM d, yyyy')}</div>
      </div>

      <div className="flex-1" />

      {/* Global Search */}
      <div ref={searchRef} className="relative hidden sm:block">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
          <input
            type="text"
            placeholder="Search products, customers, employees..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            className="pl-9 pr-9 py-2 w-72 text-sm bg-background border border-soft-grey rounded-xl
                       text-primary-text placeholder-secondary-text/60 focus:outline-none focus:ring-2
                       focus:ring-navy/30 focus:border-navy transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(''); setSearchResults([]); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text hover:text-primary-text"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <AnimatePresence>
          {searchOpen && (searchResults.length > 0 || isSearching) && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-card-hover border border-soft-grey z-50 overflow-hidden"
            >
              {isSearching ? (
                <div className="p-4 text-sm text-secondary-text text-center">Searching...</div>
              ) : (
                searchResults.map((result, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      navigate(routeMap[result.type] || '/app/overview');
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-background transition-colors flex items-center gap-3"
                  >
                    <span className="badge-info capitalize">{result.type}</span>
                    <span className="text-sm text-primary-text">{result.name}</span>
                  </button>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Notifications */}
      <button
        onClick={() => navigate('/app/notifications')}
        className="relative p-2.5 rounded-xl hover:bg-soft-grey transition-colors text-secondary-text hover:text-primary-text"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      {/* User Menu */}
      <div ref={userMenuRef} className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-2 p-2 rounded-xl hover:bg-soft-grey transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-navy/20 flex items-center justify-center">
            <span className="text-xs font-semibold text-navy">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-medium text-primary-text leading-tight">{user?.name}</div>
            <div className="text-[10px] text-secondary-text">{user?.role}</div>
          </div>
          <ChevronDown size={14} className="text-secondary-text hidden md:block" />
        </button>

        <AnimatePresence>
          {userMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 4 }}
              className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-card-hover border border-soft-grey z-50 overflow-hidden"
            >
              <div className="p-3 border-b border-soft-grey">
                <div className="text-sm font-semibold text-primary-text">{user?.name}</div>
                <div className="text-xs text-secondary-text">{user?.email}</div>
              </div>
              <div className="p-2">
                <button
                  onClick={() => { navigate('/app/settings'); setUserMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-background transition-colors text-sm text-primary-text"
                >
                  <Settings size={15} />
                  Settings
                </button>
                <button
                  onClick={() => { navigate('/app/settings'); setUserMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-background transition-colors text-sm text-primary-text"
                >
                  <User size={15} />
                  Profile
                </button>
                <div className="border-t border-soft-grey mt-1 pt-1">
                  <button
                    onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm text-red-600"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
