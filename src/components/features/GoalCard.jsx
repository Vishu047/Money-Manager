import { motion } from 'framer-motion';
import { Target, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function GoalCard({ goal, onContribute, currency = 'INR' }) {
  const saved = (goal.contributions || []).reduce((s, c) => s + Number(c.amount), 0);
  const target = Number(goal.target) || 0;
  const pct = target ? Math.min(Math.round((saved / target) * 100), 100) : 0;
  const isComplete = saved >= target;

  const r = 52, circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
      className="glass border border-white/[0.08] rounded-2xl p-6 flex flex-col gap-4 hover:border-violet-500/30 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-white text-base">{goal.name}</h3>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
            <Calendar size={12} />
            {goal.deadline ? formatDate(goal.deadline) : 'No deadline'}
          </div>
        </div>
        {isComplete && <span className="badge text-xs" style={{ background: 'rgba(16,185,129,0.15)', color: '#6ee7b7' }}>✓ Complete</span>}
      </div>

      <div className="flex items-center gap-5">
        <div className="relative w-28 h-28 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <motion.circle cx="60" cy="60" r={r} fill="none" stroke="url(#goalGrad)" strokeWidth="10"
              strokeDasharray={circ} strokeDashoffset={offset}
              strokeLinecap="round" initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1, ease: 'easeOut' }} />
            <defs>
              <linearGradient id="goalGrad" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" /><stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-white">{pct}%</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <div>
            <p className="text-xs text-gray-500 mb-1">Saved</p>
            <p className="text-lg font-bold text-violet-400">{formatCurrency(saved, currency)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Target</p>
            <p className="text-sm font-semibold text-white">{formatCurrency(target, currency)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Remaining</p>
            <p className="text-sm font-semibold text-gray-400">{formatCurrency(Math.max(0, target - saved), currency)}</p>
          </div>
        </div>
      </div>

      {!isComplete && (
        <button onClick={() => onContribute?.(goal)}
          className="btn-primary w-full justify-center text-sm">
          + Add Contribution
        </button>
      )}
    </motion.div>
  );
}
