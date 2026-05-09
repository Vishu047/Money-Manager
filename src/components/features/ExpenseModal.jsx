import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, RefreshCw, RefreshCcw } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useFinance } from '../../contexts/FinanceContext';
import toast from 'react-hot-toast';

const METHODS = ['UPI', 'Cash', 'Card', 'Net Banking', 'Wallet'];
const RECUR_FREQ = ['daily', 'weekly', 'monthly', 'yearly'];

export default function ExpenseModal({ isOpen, onClose, expense = null }) {
  const { addExpense, updateExpense, categories, currency } = useFinance();
  const [scanning, setScanning] = useState(false);
  const [form, setForm] = useState({
    amount: '', category: 'food', method: 'UPI', notes: '',
    date: new Date().toISOString().split('T')[0], isRecurring: false, recurFreq: 'monthly',
  });

  useEffect(() => {
    if (expense) setForm({ ...form, ...expense });
    else setForm({ amount: '', category: 'food', method: 'UPI', notes: '', date: new Date().toISOString().split('T')[0], isRecurring: false, recurFreq: 'monthly' });
  }, [expense, isOpen]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    try {
      const Tesseract = (await import('tesseract.js')).default;
      const { data: { text } } = await Tesseract.recognize(file, 'eng');
      const match = text.match(/(?:total|amount|rs\.?|₹)\s*[\s:]?\s*(\d+(?:[.,]\d{1,2})?)/i);
      if (match) { set('amount', parseFloat(match[1].replace(',', ''))); toast.success('Amount extracted from bill!'); }
      else toast.error('Could not extract amount. Please enter manually.');
    } catch { toast.error('OCR scan failed.'); }
    setScanning(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) { toast.error('Please enter a valid amount'); return; }
    if (expense) { updateExpense(expense.id, form); toast.success('Expense updated!'); }
    else { addExpense(form); toast.success('Expense added!'); }
    onClose();
  };

  const catObj = categories.find(c => c.id === form.category) || categories[0];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={expense ? 'Edit Expense' : 'Add New Expense'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount + Scan */}
        <div>
          <label className="label">Amount</label>
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input type="number" min="0" step="0.01" required value={form.amount}
                onChange={e => set('amount', e.target.value)}
                className="input-glass pl-8" placeholder="0.00" />
            </div>
            <label className={`btn-secondary cursor-pointer text-sm px-3 py-2.5 rounded-xl flex items-center gap-2 ${scanning ? 'opacity-60' : ''}`}>
              {scanning ? <RefreshCw size={16} className="animate-spin" /> : <Camera size={16} />}
              {scanning ? 'Scanning…' : 'Scan'}
              <input type="file" accept="image/*" className="hidden" onChange={handleScan} disabled={scanning} />
            </label>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label">Category</label>
          <div className="grid grid-cols-5 gap-2">
            {categories.slice(0, 10).map(c => (
              <button key={c.id} type="button" onClick={() => set('category', c.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all text-center ${form.category === c.id ? 'border-violet-500/60 bg-violet-500/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'}`}>
                <span className="text-lg">{c.emoji}</span>
                <span className="text-[10px] text-gray-400 leading-tight truncate w-full">{c.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Method + Date */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Method</label>
            <select value={form.method} onChange={e => set('method', e.target.value)} className="select-glass">
              {METHODS.map(m => <option key={m} value={m} className="bg-gray-900">{m}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="input-glass" />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="label">Notes (Optional)</label>
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
            className="input-glass resize-none" rows={2} placeholder="What was this for?" />
        </div>

        {/* Recurring */}
        <div className="flex items-center gap-3 p-3 rounded-xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
          {/* Animated Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={form.isRecurring}
            onClick={() => set('isRecurring', !form.isRecurring)}
            className={`toggle-track ${form.isRecurring ? 'toggle-track-on' : 'toggle-track-off'}`}
          >
            <motion.span
              className="block absolute top-1 w-4 h-4 bg-white rounded-full shadow-md"
              animate={{ x: form.isRecurring ? 20 : 4 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32, mass: 0.8 }}
              style={{ willChange: 'transform' }}
            />
          </button>

          <span className="text-sm font-medium flex-1" style={{ color: 'var(--color-text)' }}>Recurring expense</span>

          <AnimatePresence>
            {form.isRecurring && (
              <motion.div
                initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                animate={{ opacity: 1, width: 'auto', marginLeft: 4 }}
                exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                <select
                  value={form.recurFreq}
                  onChange={e => set('recurFreq', e.target.value)}
                  className="select-glass py-1.5 text-xs"
                  style={{ width: '108px' }}
                >
                  {RECUR_FREQ.map(f => (
                    <option key={f} value={f} style={{ background: 'var(--color-bg)', textTransform: 'capitalize' }}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </option>
                  ))}
                </select>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1">{expense ? 'Save Changes' : 'Add Expense'}</Button>
        </div>
      </form>
    </Modal>
  );
}
