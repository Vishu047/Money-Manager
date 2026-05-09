import { motion } from 'framer-motion';
import { Users, Wallet, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';

export default function GroupCard({ group, onClick }) {
  const { currentUser } = useAuth();
  const memberCount = group.members?.length || 0;
  const currency = group.currency || 'INR';

  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}
      onClick={onClick} className="glass border border-white/[0.08] rounded-2xl p-5 cursor-pointer hover:border-violet-500/30 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600/30 to-indigo-600/30 border border-violet-500/20 flex items-center justify-center text-2xl">
            {group.emoji || '🌍'}
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">{group.name}</h3>
            <p className="text-xs text-gray-500 capitalize">{group.type || 'Group'}</p>
          </div>
        </div>
        <span className={`badge ${group.isSettled ? 'badge-emerald' : 'badge-violet'} text-xs`} style={{ background: group.isSettled ? 'rgba(16,185,129,0.15)' : 'rgba(139,92,246,0.15)', color: group.isSettled ? '#6ee7b7' : '#c4b5fd' }}>
          {group.isSettled ? 'Settled' : 'Active'}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {(group.members || []).slice(0, 4).map((m, i) => (
              <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 border-2 border-gray-950 flex items-center justify-center text-white text-[10px] font-bold">
                {m.name?.charAt(0)?.toUpperCase()}
              </div>
            ))}
            {memberCount > 4 && <div className="w-7 h-7 rounded-full bg-white/10 border-2 border-gray-950 flex items-center justify-center text-gray-400 text-[10px]">+{memberCount - 4}</div>}
          </div>
          <span className="text-xs text-gray-500">{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Total spent</p>
          <p className="text-sm font-bold text-white">{formatCurrency(group.totalSpend || 0, currency)}</p>
        </div>
      </div>
    </motion.div>
  );
}
