import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import Button from '../ui/Button';

export default function SettlementCard({ settlement, onSettle, currency = 'INR', disabled }) {
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between p-4 rounded-xl bg-amber-500/5 border border-amber-500/15 gap-4">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500/20 to-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 text-xs font-bold shrink-0">
          {settlement.fromName?.charAt(0)?.toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{settlement.fromName}</p>
          <p className="text-xs text-gray-500">owes</p>
        </div>
        <ArrowRight size={14} className="text-gray-500 shrink-0 mx-1" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{settlement.toName}</p>
          <p className="text-xs text-violet-400 font-semibold">{formatCurrency(settlement.amount, currency)}</p>
        </div>
      </div>
      {onSettle && (
        <Button variant="success" size="sm" onClick={() => onSettle(settlement)} disabled={disabled}>
          <Check size={14} /> Settle
        </Button>
      )}
    </motion.div>
  );
}
