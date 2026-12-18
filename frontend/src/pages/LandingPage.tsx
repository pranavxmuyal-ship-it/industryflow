import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import {
  Zap, ArrowRight, Package, Users, UserCheck, Truck,
  BarChart3, Shield, Bell, TrendingUp, CheckCircle2,
  ChevronDown, Star, Activity, AlertTriangle
} from 'lucide-react';

// === ANIMATED DASHBOARD PREVIEW ===
function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, rotateX: 15, rotateY: -5, y: 40 }}
      animate={{ opacity: 1, rotateX: 8, rotateY: -3, y: 0 }}
      transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-soft-grey overflow-hidden"
    >
      {/* Header */}
      <div className="bg-navy p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center">
            <Zap size={12} className="text-white" fill="white" />
          </div>
          <span className="text-white font-semibold text-sm">IndustryFlow</span>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-2 h-2 rounded-full bg-steel/10" />
          <span className="text-white/70 text-xs">Live</span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* KPI Row */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Products', value: '247', color: 'bg-navy/10 text-steel' },
            { label: 'Customers', value: '84', color: 'bg-navy/10 text-navy' },
            { label: 'Orders', value: '12', color: 'bg-amber-brand/20 text-purple-dark' },
          ].map((kpi, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className={`${kpi.color} rounded-xl p-2.5 text-center`}
            >
              <div className="font-bold text-lg leading-tight">{kpi.value}</div>
              <div className="text-xs opacity-80">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Activity bars */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-secondary-text">Stock Levels</div>
          {[
            { label: 'Electronics', pct: 72, color: 'bg-navy' },
            { label: 'Apparel', pct: 45, color: 'bg-steel/10' },
            { label: 'Hardware', pct: 88, color: 'bg-navy' },
          ].map((bar, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="text-xs text-secondary-text w-20 truncate">{bar.label}</div>
              <div className="flex-1 h-1.5 bg-soft-grey rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.pct}%` }}
                  transition={{ delay: 1 + i * 0.15, duration: 0.8, ease: 'easeOut' }}
                  className={`h-full ${bar.color} rounded-full`}
                />
              </div>
              <div className="text-xs font-medium text-primary-text w-8">{bar.pct}%</div>
            </div>
          ))}
        </div>

        {/* Alerts */}
        <div className="space-y-1.5">
          {[
            { text: 'Low stock: Wireless Headphones', type: 'warning' },
            { text: 'Order #PO-012 delivered', type: 'success' },
            { text: 'Follow-up overdue: TechCorp', type: 'danger' },
          ].map((alert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.2 + i * 0.1 }}
              className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                alert.type === 'warning' ? 'bg-amber-50 text-amber-700' :
                alert.type === 'success' ? 'bg-green-50 text-green-700' :
                'bg-red-50 text-red-600'
              }`}
            >
              {alert.type === 'warning' ? <AlertTriangle size={12} /> :
               alert.type === 'success' ? <CheckCircle2 size={12} /> :
               <Bell size={12} />}
              {alert.text}
            </motion.div>
          ))}
        </div>

        {/* Live activity */}
        <div className="border-t border-soft-grey pt-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-secondary-text">Live Activity</div>
            <div className="live-indicator"><div className="live-dot" /><span>Live</span></div>
          </div>
          <motion.div
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="mt-1 text-xs text-secondary-text"
          >
            <Activity size={10} className="inline mr-1" />
            Sarah marked attendance for 3 employees
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// === SECTION WRAPPER WITH ANIMATION ===
function AnimatedSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// === FEATURE CARD ===
function FeatureCard({ icon: Icon, title, description, color }: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.10)' }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl p-6 border border-soft-grey shadow-card cursor-pointer"
    >
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4`}>
        <Icon size={22} />
      </div>
      <h3 className="font-heading font-bold text-primary-text mb-2">{title}</h3>
      <p className="text-sm text-secondary-text leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* === NAVBAR === */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 glassmorphism border-b border-white/40"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-navy shadow-purple flex items-center justify-center">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="font-heading font-bold text-primary-text text-lg">IndustryFlow</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-secondary-text">
            <a href="#problem" className="hover:text-primary-text transition-colors">Why IndustryFlow</a>
            <a href="#modules" className="hover:text-primary-text transition-colors">Platform</a>
            <a href="#how-it-works" className="hover:text-primary-text transition-colors">How It Works</a>
            <a href="#benefits" className="hover:text-primary-text transition-colors">Benefits</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-secondary-text hover:text-primary-text transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary text-sm py-2.5 px-5">
              Get Started
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* === HERO === */}
      <section ref={heroRef} className="min-h-screen flex items-center pt-16 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-steel/10 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute top-1/2 -right-20 w-80 h-80 rounded-full bg-amber-brand/20 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
            className="absolute -bottom-20 left-1/2 w-72 h-72 rounded-full bg-navy/15 blur-3xl"
          />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center w-full">
          {/* Left — Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy/10 rounded-full text-xs font-semibold text-navy border border-navy/20 mb-6"
            >
              <Star size={12} fill="currentColor" />
              Real-Time Business Operations Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="font-heading text-5xl lg:text-6xl font-bold text-primary-text leading-tight mb-6"
            >
              Your Entire Business.{' '}
              <span className="text-gradient-purple">One Intelligent View.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg text-secondary-text leading-relaxed mb-8 max-w-lg"
            >
              Monitor operations, manage resources, track performance and make smarter decisions — all from one connected workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap gap-4 mb-10"
            >
              <Link to="/register" className="btn-primary flex items-center gap-2 text-base py-3.5 px-7">
                Explore Platform
                <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn-secondary flex items-center gap-2 text-base py-3.5 px-7">
                View Live Demo
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-center gap-6 text-sm text-secondary-text"
            >
              {['No credit card required', 'Demo data included', 'Instant access'].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-steel" />
                  {item}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — Dashboard Preview */}
          <div className="flex justify-center lg:justify-end">
            <DashboardPreview />
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-secondary-text"
        >
          <span className="text-xs">Scroll to explore</span>
          <ChevronDown size={16} />
        </motion.div>
      </section>

      {/* === BUSINESS PROBLEM === */}
      <section id="problem" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 rounded-full text-xs font-semibold text-amber-700 border border-amber-200 mb-4">
                <AlertTriangle size={12} />
                The Business Problem
              </div>
              <h2 className="font-heading text-4xl font-bold text-primary-text mb-4">
                Disconnected Operations Cost You
              </h2>
              <p className="text-secondary-text max-w-2xl mx-auto text-lg">
                Most businesses still operate in silos — spreadsheets for inventory, sticky notes for follow-ups and email chains for supply chain updates. The result is costly.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: '📊',
                  title: 'Spreadsheet Chaos',
                  desc: 'Manual records across dozens of files mean data is always outdated, inconsistent and impossible to act on quickly.'
                },
                {
                  icon: '⏱️',
                  title: 'Delayed Decisions',
                  desc: 'Without real-time data, managers react to problems hours or days after they occur, amplifying the impact.'
                },
                {
                  icon: '🔗',
                  title: 'No Coordination',
                  desc: 'When inventory, HR and supply chain teams operate separately, errors multiply and opportunities slip away.'
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="bg-background rounded-2xl p-6 border border-soft-grey"
                >
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <h3 className="font-heading font-bold text-primary-text mb-2">{item.title}</h3>
                  <p className="text-sm text-secondary-text leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === SOLUTION === */}
      <section className="py-24 bg-navy relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-steel/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-amber-brand/20 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative">
          <AnimatedSection className="text-center">
            <h2 className="font-heading text-4xl lg:text-5xl font-bold text-white mb-6">
              One Centralized Business Workspace
            </h2>
            <p className="text-steel-light text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
              IndustryFlow connects every part of your operation — inventory, customers, employees and suppliers — into one intelligent platform that updates in real time.
            </p>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { label: 'Real-Time Updates', icon: Activity },
                { label: 'Smart Alerts', icon: Bell },
                { label: 'Full Visibility', icon: BarChart3 },
                { label: 'Secure Access', icon: Shield },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/20"
                >
                  <item.icon size={24} className="text-steel-light mb-3 mx-auto" />
                  <div className="text-white font-semibold text-sm text-center">{item.label}</div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === MODULES === */}
      <section id="modules" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <div className="text-center mb-16">
              <h2 className="font-heading text-4xl font-bold text-primary-text mb-4">Platform Modules</h2>
              <p className="text-secondary-text text-lg max-w-2xl mx-auto">
                Every core business operation in one place, working together.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Package,
                  title: 'Inventory Management',
                  description: 'Track stock levels, record transactions, set reorder alerts and manage your entire product catalog.',
                  color: 'bg-navy/10 text-steel',
                },
                {
                  icon: Users,
                  title: 'Customer Relationship',
                  description: 'Manage leads, record interactions, schedule follow-ups and track your sales pipeline stage by stage.',
                  color: 'bg-navy/10 text-navy',
                },
                {
                  icon: UserCheck,
                  title: 'Employee Attendance',
                  description: 'Track daily check-ins, monitor absences, manage departments and maintain an attendance history.',
                  color: 'bg-amber-brand/20 text-purple-dark',
                },
                {
                  icon: Truck,
                  title: 'Supply Chain',
                  description: 'Manage suppliers, create purchase orders and track shipments from placement to delivery.',
                  color: 'bg-navy/10 text-steel',
                },
                {
                  icon: BarChart3,
                  title: 'Business Analytics',
                  description: 'Visualize trends across inventory, customers, employees and supply chain with interactive reports.',
                  color: 'bg-navy/10 text-navy',
                },
                {
                  icon: Bell,
                  title: 'Real-Time Alerts',
                  description: 'Automatic alerts for low stock, delayed shipments, overdue follow-ups and attendance exceptions.',
                  color: 'bg-amber-100 text-amber-700',
                },
              ].map((module, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <FeatureCard {...module} />
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === HOW IT WORKS === */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <div className="text-center mb-16">
              <h2 className="font-heading text-4xl font-bold text-primary-text mb-4">How It Works</h2>
              <p className="text-secondary-text text-lg max-w-xl mx-auto">
                From action to insight in seconds.
              </p>
            </div>

            <div className="relative">
              <div className="hidden md:block absolute top-10 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-gradient-to-r from-steel via-navy to-amber-brand" />
              <div className="grid md:grid-cols-4 gap-8">
                {[
                  { step: '01', title: 'Record Operation', desc: 'Staff record inventory, attendance or customer updates directly in the platform.' },
                  { step: '02', title: 'Instant Processing', desc: 'The backend validates and stores every change with a full audit trail.' },
                  { step: '03', title: 'Real-Time Broadcast', desc: 'The system immediately distributes updates to all connected dashboards.' },
                  { step: '04', title: 'Smart Alerts', desc: 'If a threshold is crossed, alerts appear instantly so managers can act.' },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="text-center relative"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-navy flex items-center justify-center mx-auto mb-4 shadow-purple relative z-10">
                      <span className="text-white font-heading font-bold text-sm">{item.step}</span>
                    </div>
                    <h3 className="font-heading font-bold text-primary-text mb-2">{item.title}</h3>
                    <p className="text-sm text-secondary-text leading-relaxed">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === BENEFITS === */}
      <section id="benefits" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="font-heading text-4xl font-bold text-primary-text mb-6">
                  Built for the Way You Actually Operate
                </h2>
                <p className="text-secondary-text text-lg mb-8 leading-relaxed">
                  IndustryFlow gives your team one shared workspace, so everyone works from the same information and decisions happen faster.
                </p>
                <div className="space-y-4">
                  {[
                    { title: 'Better Visibility', desc: 'See every corner of your business from one dashboard.' },
                    { title: 'Faster Response', desc: 'Alerts reach the right person the moment something needs attention.' },
                    { title: 'Organized Records', desc: 'No more scattered spreadsheets or outdated files.' },
                    { title: 'Improved Coordination', desc: 'Every team operates from the same live data.' },
                  ].map((benefit, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-4"
                    >
                      <div className="w-8 h-8 rounded-xl bg-navy/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 size={16} className="text-steel" />
                      </div>
                      <div>
                        <div className="font-semibold text-primary-text">{benefit.title}</div>
                        <div className="text-sm text-secondary-text">{benefit.desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { number: '1', label: 'Platform', sub: 'for every operation' },
                  { number: '<2s', label: 'Alert Speed', sub: 'real-time delivery' },
                  { number: '5', label: 'Modules', sub: 'fully integrated' },
                  { number: '24/7', label: 'Monitoring', sub: 'always operational' },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="card text-center py-8"
                  >
                    <div className="font-heading text-3xl font-bold text-gradient-purple mb-1">{stat.number}</div>
                    <div className="font-semibold text-primary-text text-sm">{stat.label}</div>
                    <div className="text-xs text-secondary-text">{stat.sub}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === CTA === */}
      <section className="py-24 bg-navy relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-brand/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-steel/10 blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <AnimatedSection>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6"
            >
              <Zap size={28} className="text-white" fill="white" />
            </motion.div>
            <h2 className="font-heading text-4xl lg:text-5xl font-bold text-white mb-6">
              Bring Your Business Operations Together.
            </h2>
            <p className="text-amber-brand text-lg mb-10 max-w-xl mx-auto">
              One platform for inventory, customers, employees and supply chain. Start with demo data and explore immediately.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="bg-white text-navy px-8 py-4 rounded-xl font-semibold text-base hover:bg-background transition-colors shadow-lg flex items-center gap-2">
                Get Started Free
                <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="bg-white/10 text-white px-8 py-4 rounded-xl font-semibold text-base hover:bg-white/20 transition-colors border border-white/30">
                Sign In
              </Link>
            </div>
            <div className="mt-6 text-amber/70 text-sm">
              <TrendingUp size={14} className="inline mr-1" />
              Demo workspace available immediately after registration
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* === FOOTER === */}
      <footer className="bg-navy py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                <Zap size={16} className="text-white" fill="white" />
              </div>
              <div>
                <div className="font-heading font-bold text-white">IndustryFlow</div>
                <div className="text-xs text-steel-light">One Platform. Every Operation. Total Control.</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-steel-light/80">
              <a href="#" className="hover:text-white transition-colors">About</a>
              <a href="#modules" className="hover:text-white transition-colors">Platform</a>
              <a href="#benefits" className="hover:text-white transition-colors">Features</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-steel-light/60">
            © 2026 IndustryFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
