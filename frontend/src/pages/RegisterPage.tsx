import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { authApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const INDUSTRIES = [
  'Retail', 'Manufacturing', 'Distribution', 'Food & Beverage',
  'Technology', 'Healthcare', 'Construction', 'Logistics', 'Other'
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({
    businessName: '', ownerName: '', email: '',
    password: '', confirmPassword: '', industry: '', location: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.businessName.trim()) errs.businessName = 'Business name is required';
    if (!form.ownerName.trim()) errs.ownerName = 'Owner name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!form.industry) errs.industry = 'Please select your industry';
    if (!form.location.trim()) errs.location = 'Location is required';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setIsLoading(true);
    try {
      await authApi.register({
        businessName: form.businessName,
        ownerName: form.ownerName,
        email: form.email,
        password: form.password,
        industry: form.industry,
        location: form.location,
      });
      toast.success('Account created! Welcome to IndustryFlow.');
      await login(form.email, form.password);
      navigate('/app/overview');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const set = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="min-h-screen flex">
      {/* Left — Brand */}
      <div className="hidden lg:flex flex-col w-2/5 bg-navy relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity }} className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-amber-brand/20 blur-3xl" />
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 12, repeat: Infinity, delay: 3 }} className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-steel/10 blur-3xl" />
        </div>
        <div className="relative flex flex-col h-full p-12 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Zap size={20} className="text-white" fill="white" />
            </div>
            <span className="font-heading font-bold text-white text-xl">IndustryFlow</span>
          </div>
          <div>
            <h2 className="font-heading text-3xl font-bold text-white mb-4 leading-tight">
              Set up your business workspace in minutes.
            </h2>
            <div className="space-y-3">
              {[
                'Full inventory management',
                'Customer relationship tracking',
                'Employee attendance monitoring',
                'Supply chain visibility',
                'Real-time alerts and analytics',
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-3 text-amber/90 text-sm"
                >
                  <CheckCircle2 size={16} className="text-amber-brand flex-shrink-0" />
                  {item}
                </motion.div>
              ))}
            </div>
          </div>
          <div className="text-amber/60 text-xs">Already have an account? <Link to="/login" className="text-amber-brand hover:text-white underline">Sign in</Link></div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg py-8"
        >
          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold text-primary-text mb-2">Create your account</h1>
            <p className="text-secondary-text">Register your business and get started immediately</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Business Name</label>
                <input type="text" value={form.businessName} onChange={(e) => set('businessName', e.target.value)}
                  className={`input-field ${errors.businessName ? 'border-red-400' : ''}`} placeholder="Acme Corp" />
                {errors.businessName && <p className="mt-1 text-xs text-red-500">{errors.businessName}</p>}
              </div>
              <div>
                <label className="label">Owner Name</label>
                <input type="text" value={form.ownerName} onChange={(e) => set('ownerName', e.target.value)}
                  className={`input-field ${errors.ownerName ? 'border-red-400' : ''}`} placeholder="John Smith" />
                {errors.ownerName && <p className="mt-1 text-xs text-red-500">{errors.ownerName}</p>}
              </div>
            </div>

            <div>
              <label className="label">Business Email</label>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)}
                className={`input-field ${errors.email ? 'border-red-400' : ''}`} placeholder="john@acmecorp.com" />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Industry</label>
                <select value={form.industry} onChange={(e) => set('industry', e.target.value)}
                  className={`select-field ${errors.industry ? 'border-red-400' : ''}`}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                </select>
                {errors.industry && <p className="mt-1 text-xs text-red-500">{errors.industry}</p>}
              </div>
              <div>
                <label className="label">Business Location</label>
                <input type="text" value={form.location} onChange={(e) => set('location', e.target.value)}
                  className={`input-field ${errors.location ? 'border-red-400' : ''}`} placeholder="New York, NY" />
                {errors.location && <p className="mt-1 text-xs text-red-500">{errors.location}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={form.password}
                    onChange={(e) => set('password', e.target.value)}
                    className={`input-field pr-10 ${errors.password ? 'border-red-400' : ''}`}
                    placeholder="Min. 8 characters" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text hover:text-primary-text">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input type="password" value={form.confirmPassword}
                  onChange={(e) => set('confirmPassword', e.target.value)}
                  className={`input-field ${errors.confirmPassword ? 'border-red-400' : ''}`}
                  placeholder="Repeat password" />
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
            >
              {isLoading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <> Create Account <ArrowRight size={18} /> </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-secondary-text mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-navy font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
