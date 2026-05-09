import { motion } from 'framer-motion';
import { useFinance } from '../contexts/FinanceContext';
import ChartSwitcher from '../components/charts/ChartSwitcher';
import { formatCurrency } from '../utils/formatters';
import { DEFAULT_CATEGORIES } from '../utils/formatters';

export default function Analytics() {
  const { expenses, getExpensesByCategory, getMonthlyTrend, budget, currency, getTotalExpenses } = useFinance();

  const catSpent = getExpensesByCategory();
  const catData = Object.entries(catSpent).map(([id, amount]) => {
    const cat = DEFAULT_CATEGORIES.find(c => c.id === id);
    return { name: `${cat?.emoji || '💰'} ${cat?.name || id}`, amount };
  }).sort((a, b) => b.amount - a.amount);

  const trend = getMonthlyTrend().map(({ month, amount }) => ({ name: month, amount }));

  const budgetVsActual = Object.entries(budget.categories || {}).map(([id, limit]) => {
    const cat = DEFAULT_CATEGORIES.find(c => c.id === id);
    return { name: cat?.name || id, budget: limit, actual: catSpent[id] || 0 };
  });

  const totalSpent = getTotalExpenses();

  return (
    <div className="space-y-6">
      <div><h1 className="page-header">Analytics</h1><p className="page-sub">Deep insights into your spending</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'All Time Spent', value: formatCurrency(totalSpent, currency) },
          { label: 'Total Transactions', value: expenses.length },
          { label: 'Avg / Transaction', value: expenses.length ? formatCurrency(totalSpent / expenses.length, currency) : '—' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 border border-white/[0.08]">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSwitcher data={catData} dataKey="amount" nameKey="name" title="Spending by Category" />
        <ChartSwitcher data={trend} dataKey="amount" nameKey="name" title="Monthly Trend" />
      </div>

      {budgetVsActual.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-white/[0.08]">
          <h3 className="font-semibold text-white mb-5">Budget vs Actual</h3>
          <div className="space-y-4">
            {budgetVsActual.map(item => {
              const pct = item.budget ? Math.min((item.actual / item.budget) * 100, 100) : 0;
              const over = item.actual > item.budget && item.budget > 0;
              return (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-300">{item.name}</span>
                    <span className={over ? 'text-rose-400' : 'text-gray-400'}>
                      {formatCurrency(item.actual, currency)} / {formatCurrency(item.budget, currency)}
                    </span>
                  </div>
                  <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                    <motion.div className={`h-full rounded-full ${over ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
