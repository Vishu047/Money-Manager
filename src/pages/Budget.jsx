import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, PlusCircle } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

export default function Budget() {
  const { budget, updateBudget, categories, getExpensesByCategory, getTotalExpenses, currency } = useFinance();
  const [totalInput, setTotalInput] = useState('');
  const [catInputs, setCatInputs] = useState({});

  const totalSpent = getTotalExpenses(new Date().toISOString().substring(0, 7));
  const catSpent = getExpensesByCategory(new Date().toISOString().substring(0, 7));

  useEffect(() => { setTotalInput(budget.total || ''); setCatInputs(budget.categories || {}); }, [budget]);

  const saveTotal = () => { updateBudget({ ...budget, total: Number(totalInput) }); toast.success('Budget saved!'); };
  const saveCat = (id) => { updateBudget({ ...budget, categories: { ...budget.categories, [id]: Number(catInputs[id] || 0) } }); toast.success('Category limit saved!'); };

  const bar = (spent, limit) => {
    if (!limit) return null;
    const pct = Math.min((spent / limit) * 100, 100);
    const color = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';
    return (
      <div className="mt-3 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">{pct.toFixed(0)}% used</span>
          <span className={pct >= 100 ? 'text-rose-400' : 'text-gray-400'}>{formatCurrency(spent, currency)} / {formatCurrency(limit, currency)}</span>
        </div>
        <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
        {pct >= 100 && <p className="text-xs text-rose-400 flex items-center gap-1"><AlertTriangle size={12}/> Over limit by {formatCurrency(spent - limit, currency)}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div><h1 className="page-header">Budget</h1><p className="page-sub">Set and track your monthly spending limits</p></div>

      {/* Overall */}
      <div className="glass rounded-2xl p-6 border border-white/[0.08]">
        <h2 className="text-base font-semibold text-white mb-4">Monthly Budget</h2>
        <div className="flex gap-3 items-end max-w-sm">
          <div className="flex-1">
            <label className="label">Total Budget (₹)</label>
            <input type="number" value={totalInput} onChange={e => setTotalInput(e.target.value)} className="input-glass" placeholder="e.g. 50000" />
          </div>
          <Button onClick={saveTotal}>Save</Button>
        </div>
        {budget.total > 0 && bar(totalSpent, budget.total)}
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4">Category Limits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => {
            const spent = catSpent[cat.id] || 0;
            const limit = budget.categories?.[cat.id] || 0;
            return (
              <motion.div key={cat.id} whileHover={{ y: -2 }} className="glass rounded-2xl p-5 border border-white/[0.08]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{cat.emoji}</span>
                    <span className="text-sm font-semibold text-white">{cat.name}</span>
                  </div>
                  {limit > 0 && spent <= limit
                    ? <CheckCircle2 size={16} className="text-emerald-400" />
                    : limit > 0 && spent > limit
                    ? <AlertTriangle size={16} className="text-rose-400" />
                    : null}
                </div>
                <div className="flex gap-2 items-center">
                  <input type="number" min="0" value={catInputs[cat.id] || ''}
                    onChange={e => setCatInputs(c => ({ ...c, [cat.id]: e.target.value }))}
                    className="input-glass py-2 text-sm flex-1" placeholder="Set limit" />
                  <Button size="sm" variant="secondary" onClick={() => saveCat(cat.id)}>Set</Button>
                </div>
                {limit > 0 ? bar(spent, limit) : <p className="text-xs text-gray-600 mt-2">Spent: {formatCurrency(spent, currency)} · No limit</p>}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
