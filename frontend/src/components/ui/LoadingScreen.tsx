import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-6"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 rounded-full border-3 border-soft-grey border-t-navy"
            style={{ borderWidth: '3px' }}
          />
          <div>
            <div className="font-heading font-bold text-xl text-primary-text">IndustryFlow</div>
            <div className="text-xs text-secondary-text">Loading your workspace...</div>
          </div>
        </div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '200px' }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
          className="h-1 bg-navy rounded-full"
        />
      </motion.div>
    </div>
  );
}
