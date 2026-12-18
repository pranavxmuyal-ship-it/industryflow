import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';

export default function OnboardingPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card max-w-lg w-full text-center py-12">
        <div className="w-16 h-16 rounded-2xl bg-navy mx-auto mb-6 flex items-center justify-center shadow-purple">
          <Zap size={28} className="text-white" fill="white" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-primary-text mb-3">Your workspace is ready!</h1>
        <p className="text-secondary-text mb-8">We've set up demo data so you can explore immediately.</p>
        <button onClick={() => navigate('/app/overview')} className="btn-primary flex items-center gap-2 mx-auto">
          Go to Dashboard <ArrowRight size={16} />
        </button>
      </motion.div>
    </div>
  );
}
