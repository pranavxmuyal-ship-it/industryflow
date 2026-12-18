import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authApi } from '../services/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error('Enter your email address'); return; }
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSubmitted(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-card border border-soft-grey p-8"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="font-heading font-bold text-primary-text">IndustryFlow</span>
        </div>

        {submitted ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-navy/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={28} className="text-steel" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-primary-text mb-2">Check your email</h2>
            <p className="text-secondary-text text-sm mb-6">
              If an account exists for <strong>{email}</strong>, you'll receive password reset instructions shortly.
            </p>
            <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2">
              <ArrowLeft size={16} />
              Back to Sign In
            </Link>
          </motion.div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-bold text-primary-text mb-2">Reset your password</h1>
              <p className="text-secondary-text text-sm">Enter your business email and we'll send reset instructions.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Business Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-9" placeholder="you@business.com" />
                </div>
              </div>
              <button type="submit" disabled={isLoading} className="btn-primary w-full">
                {isLoading ? 'Sending...' : 'Send Reset Instructions'}
              </button>
            </form>
            <Link to="/login" className="flex items-center justify-center gap-2 mt-4 text-sm text-secondary-text hover:text-primary-text transition-colors">
              <ArrowLeft size={14} />
              Back to Sign In
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}
