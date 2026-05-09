import { motion } from 'framer-motion';
import { clsx } from 'clsx';

export default function Card({ children, className, gradient, hover = true, onClick }) {
  return (
    <motion.div
      whileHover={hover ? { y: -2, scale: 1.005 } : undefined}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={clsx(
        'glass rounded-2xl border border-white/[0.08] transition-all duration-300',
        hover && 'hover:border-white/[0.14] hover:bg-white/[0.05] cursor-pointer',
        gradient && 'bg-gradient-to-br from-violet-600/10 to-indigo-600/5',
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, color = 'violet', trend, className }) {
  const colors = {
    violet: 'from-violet-600/20 to-violet-600/5 border-violet-500/20',
    indigo: 'from-indigo-600/20 to-indigo-600/5 border-indigo-500/20',
    emerald: 'from-emerald-600/20 to-emerald-600/5 border-emerald-500/20',
    rose: 'from-rose-600/20 to-rose-600/5 border-rose-500/20',
    amber: 'from-amber-600/20 to-amber-600/5 border-amber-500/20',
  };
  const iconColors = { violet: 'text-violet-400', indigo: 'text-indigo-400', emerald: 'text-emerald-400', rose: 'text-rose-400', amber: 'text-amber-400' };

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
      className={clsx('p-6 rounded-2xl border bg-gradient-to-br backdrop-blur-xl', colors[color], className)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        {Icon && <div className={clsx('p-2.5 rounded-xl bg-white/10', iconColors[color])}>
          <Icon size={20} />
        </div>}
      </div>
      {(subtitle || trend !== undefined) && (
        <div className="flex items-center gap-2">
          {trend !== undefined && (
            <span className={`text-xs font-semibold ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      )}
    </motion.div>
  );
}
