import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap, ArrowRight, Activity, Package, Users, Truck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/app/overview');
    } catch {
      toast.error('Invalid credentials. Try the demo account.');
    }
  };

  const handleDemoLogin = async () => {
    try {
      await login('demo@industryflow.com', 'demo123456');
      toast.success('Welcome to IndustryFlow Demo!');
      navigate('/app/overview');
    } catch {
      toast.error('Demo login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — Brand */}
      <div className="hidden lg:flex flex-col w-1/2 bg-navy relative overflow-hidden" style={{backgroundColor:'#1B2B4B'}}>
        <div className="absolute inset-0 opacity-20">
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity }} className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-steel/10 blur-3xl" />
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 12, repeat: Infinity, delay: 2 }} className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-amber-brand/20 blur-3xl" />
        </div>
        <div className="relative flex flex-col h-full p-12">
          <div className="flex items-center gap-3 mb-auto">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Zap size={20} className="text-white" fill="white" />
            </div>
            <span className="font-heading font-bold text-white text-xl">IndustryFlow</span>
          </div>

          <div className="mb-auto">
            <h2 className="font-heading text-4xl font-bold text-white mb-4 leading-tight">
              One Platform.<br />Every Operation.<br />Total Control.
            </h2>
            <p className="text-steel-light text-lg leading-relaxed">
              Real-time business operations platform for inventory, customers, employees and supply chain.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Package, label: 'Inventory', desc: 'Real-time stock' },
              { icon: Users, label: 'Customers', desc: 'CRM pipeline' },
              { icon: Activity, label: 'Live Alerts', desc: 'Smart notifications' },
              { icon: Truck, label: 'Supply Chain', desc: 'Order tracking' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="bg-white/10 rounded-xl p-3 border border-white/20"
              >
                <item.icon size={18} className="text-steel-light mb-1" />
                <div className="text-white text-sm font-semibold">{item.label}</div>
                <div className="text-steel-light/70 text-xs">{item.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="font-heading font-bold text-primary-text text-lg">IndustryFlow</span>
          </div>

          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold text-primary-text mb-2">Welcome back</h1>
            <p className="text-secondary-text">Sign in to your business workspace</p>
          </div>

          {/* Demo login */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleDemoLogin}
            disabled={isLoading}
            className="w-full mb-6 p-4 bg-navy/10 border-2 border-navy/30 rounded-xl text-center hover:bg-navy/20 transition-all"
          >
            <div className="flex items-center justify-center gap-2">
              <span className="demo-badge">DEMO</span>
              <span className="font-semibold text-navy">Try the Demo Workspace</span>
            </div>
            <div className="text-xs text-secondary-text mt-1">demo@industryflow.com / demo123456</div>
          </motion.button>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-soft-grey" />
            <span className="text-xs text-secondary-text">or sign in with your account</span>
            <div className="flex-1 h-px bg-soft-grey" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Business Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`input-field ${errors.email ? 'border-red-400 ring-1 ring-red-400/30' : ''}`}
                placeholder="you@business.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-navy hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`input-field pr-10 ${errors.password ? 'border-red-400 ring-1 ring-red-400/30' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text hover:text-primary-text"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-secondary-text mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-navy font-semibold hover:underline">
              Register your business
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
