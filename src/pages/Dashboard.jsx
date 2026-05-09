import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, TrendingDown, TrendingUp, Target, Plus, Receipt } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import { StatCard } from '../components/ui/Card';
import ChartSwitcher from '../components/charts/ChartSwitcher';
import ExpenseModal from '../components/features/ExpenseModal';
import { formatCurrency, formatDate, DEFAULT_CATEGORIES } from '../utils/formatters';
import { format } from 'date-fns';
import EmptyState from '../components/ui/EmptyState';

const fadeUp = (i) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08, duration: 0.4 } });

export default function Dashboard() {
  const { expenses, budget, currency, getExpensesByCategory, getMonthlyTrend, getTotalExpenses } = useFinance();
  const [showModal, setShowModal] = useState(false);

  const thisMonth = format(new Date(), 'yyyy-MM');
  const totalSpent = getTotalExpenses(thisMonth);
  const totalBudget = budget.total || 0;
  const remaining = totalBudget - totalSpent;
  const lastMonth = format(new Date(new Date().setMonth(new Date().getMonth() - 1)), 'yyyy-MM');
  const lastMonthTotal = getTotalExpenses(lastMonth);
  const trend = lastMonthTotal ? Math.round(((totalSpent - lastMonthTotal) / lastMonthTotal) * 100) : 0;

  const catData = Object.entries(getExpensesByCategory(thisMonth)).map(([name, amount]) => {
    const cat = DEFAULT_CATEGORIES.find(c => c.id === name) || { name, emoji: '💰' };
    return { name: `${cat.emoji} ${cat.name || name}`, amount };
  }).sort((a, b) => b.amount - a.amount);

  const trendData = getMonthlyTrend().map(({ month, amount }) => ({ name: month, amount }));
  const recent = expenses.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div {...fadeUp(0)} className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Overview</h1>
          <p className="page-sub">{format(new Date(), 'MMMM yyyy')}</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowModal(true)}
          className="btn-primary md:hidden">
          <Plus size={16} />
        </motion.button>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Spent', value: formatCurrency(totalSpent, currency), icon: Wallet, color: 'violet', trend, subtitle: 'vs last month' },
          { title: 'Monthly Budget', value: totalBudget ? formatCurrency(totalBudget, currency) : 'Not set', icon: Target, color: 'indigo', subtitle: 'Set in Budget page' },
          { title: 'Remaining', value: formatCurrency(Math.max(0, remaining), currency), icon: remaining >= 0 ? TrendingUp : TrendingDown, color: remaining >= 0 ? 'emerald' : 'rose', subtitle: remaining < 0 ? `Over by ${formatCurrency(-remaining, currency)}` : 'Within budget' },
          { title: 'Transactions', value: expenses.filter(e => e.date?.startsWith(thisMonth)).length.toString(), icon: Receipt, color: 'amber', subtitle: 'This month' },
        ].map((s, i) => (
          <motion.div key={s.title} {...fadeUp(i + 1)}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div {...fadeUp(5)}>
          <ChartSwitcher data={catData} dataKey="amount" nameKey="name" title="Spending by Category" />
        </motion.div>
        <motion.div {...fadeUp(6)}>
          <ChartSwitcher data={trendData} dataKey="amount" nameKey="name" title="Monthly Trend" />
        </motion.div>
      </div>

      {/* Recent Expenses */}
      <motion.div {...fadeUp(7)} className="glass rounded-2xl border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
          <h3 className="font-semibold text-white">Recent Expenses</h3>
          <a href="/expenses" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">View all →</a>
        </div>
        {recent.length === 0 ? (
          <EmptyState icon={Receipt} title="No expenses yet" description="Add your first expense to get started" />
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {recent.map((exp, i) => {
              const cat = DEFAULT_CATEGORIES.find(c => c.id === exp.category);
              return (
                <motion.div key={exp.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: cat?.color + '20' || 'rgba(255,255,255,0.05)' }}>
                    {cat?.emoji || '💰'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{exp.notes || cat?.name || exp.category}</p>
                    <p className="text-xs text-gray-500">{formatDate(exp.date)} · {exp.method}</p>
                  </div>
                  <span className="text-sm font-bold text-white shrink-0">{formatCurrency(exp.amount, currency)}</span>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      <ExpenseModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}
