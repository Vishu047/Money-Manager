import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Trash2, Plus, Download } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import ExpenseModal from '../components/features/ExpenseModal';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { formatCurrency, formatDate, DEFAULT_CATEGORIES } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Expenses() {
  const { expenses, deleteExpense, categories, currency } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [editExp, setEditExp] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const allCats = [{ id: 'all', name: 'All Categories', emoji: '📋' }, ...categories];

  const filtered = useMemo(() => {
    return expenses
      .filter(e => {
        const matchSearch = !search || e.notes?.toLowerCase().includes(search.toLowerCase()) || e.category?.toLowerCase().includes(search.toLowerCase());
        const matchCat = catFilter === 'all' || e.category === catFilter;
        return matchSearch && matchCat;
      })
      .sort((a, b) => {
        if (sortBy === 'amount') return Number(b.amount) - Number(a.amount);
        return new Date(b.date) - new Date(a.date);
      });
  }, [expenses, search, catFilter, sortBy]);

  const handleDelete = (id) => {
    deleteExpense(id);
    toast.success('Expense deleted');
  };

  const handleEdit = (exp) => { setEditExp(exp); setShowModal(true); };
  const handleModalClose = () => { setShowModal(false); setEditExp(null); };

  const exportCSV = () => {
    const rows = [['Date', 'Category', 'Method', 'Notes', 'Amount'], ...filtered.map(e => [e.date, e.category, e.method, e.notes || '', e.amount])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv); a.download = 'expenses.csv'; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Expenses</h1><p className="page-sub">{filtered.length} of {expenses.length} transactions</p></div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={exportCSV}><Download size={15} /> Export</Button>
          <Button size="sm" onClick={() => setShowModal(true)}><Plus size={15} /> Add</Button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 border border-white/[0.08] flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expenses…" className="input-glass pl-10 py-2.5" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="select-glass py-2.5 flex-1 min-w-[160px]">
          {allCats.map(c => <option key={c.id} value={c.id} className="bg-gray-900">{c.emoji} {c.name}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="select-glass py-2.5 min-w-[130px]">
          <option value="date" className="bg-gray-900">Sort: Date</option>
          <option value="amount" className="bg-gray-900">Sort: Amount</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl border border-white/[0.08] overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No expenses found" description="Try changing your filters or add a new expense" action={<Button onClick={() => setShowModal(true)}><Plus size={15}/> Add Expense</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/[0.06]">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  {['Date', 'Category', 'Method', 'Notes', 'Amount', ''].map(h => (
                    <th key={h} className="text-left px-6 py-3.5 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filtered.map((exp, i) => {
                  const cat = categories.find(c => c.id === exp.category) || DEFAULT_CATEGORIES.find(c => c.id === exp.category);
                  return (
                    <motion.tr key={exp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">{formatDate(exp.date)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{cat?.emoji || '💰'}</span>
                          <span className="text-sm text-gray-300 whitespace-nowrap">{cat?.name || exp.category}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4"><Badge variant="default">{exp.method}</Badge></td>
                      <td className="px-6 py-4 text-sm text-gray-400 max-w-[200px] truncate">{exp.notes || '—'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-white whitespace-nowrap">{formatCurrency(exp.amount, currency)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(exp)} className="btn-ghost p-1.5 text-xs">Edit</button>
                          <button onClick={() => handleDelete(exp.id)} className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ExpenseModal isOpen={showModal} onClose={handleModalClose} expense={editExp} />
    </div>
  );
}
