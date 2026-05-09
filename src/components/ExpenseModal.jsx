import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';

const CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Hostel',
  'Entertainment',
  'Education',
  'Other'
];

export default function ExpenseModal({ isOpen, onClose, expense = null }) {
  const { addExpense } = useFinance();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    method: 'UPI',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (expense) {
      setFormData(expense);
    } else {
      setFormData({
        amount: '',
        category: 'Food',
        method: 'UPI',
        notes: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
  }, [expense, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (expense) {
      // update logic would go here if we implemented it, for now just add
      // we'd probably call updateExpense from context
    } else {
      addExpense(formData);
    }
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '24px'
    }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '32px', position: 'relative' }}>
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={24} />
        </button>
        
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px' }}>
          {expense ? 'Edit Expense' : 'Add New Expense'}
        </h2>

        <form onSubmit={handleSubmit} className="flex" style={{ flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Amount</label>
            <input 
              type="number" 
              required 
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={e => setFormData({...formData, amount: e.target.value})}
              className="glass-input" 
              placeholder="0.00" 
            />
          </div>

          <div className="flex" style={{ gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Category</label>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="glass-input"
                style={{ appearance: 'none' }}
              >
                {CATEGORIES.map(c => <option key={c} value={c} style={{ background: 'var(--bg-dark)' }}>{c}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Payment Method</label>
              <select 
                value={formData.method}
                onChange={e => setFormData({...formData, method: e.target.value})}
                className="glass-input"
                style={{ appearance: 'none' }}
              >
                <option value="UPI" style={{ background: 'var(--bg-dark)' }}>UPI</option>
                <option value="Cash" style={{ background: 'var(--bg-dark)' }}>Cash</option>
                <option value="Card" style={{ background: 'var(--bg-dark)' }}>Card</option>
                <option value="Net Banking" style={{ background: 'var(--bg-dark)' }}>Net Banking</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Date</label>
            <input 
              type="date" 
              required 
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
              className="glass-input" 
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Notes (Optional)</label>
            <textarea 
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              className="glass-input" 
              placeholder="What was this for?"
              rows="3"
            />
          </div>

          <div className="flex justify-between" style={{ marginTop: '16px', gap: '16px' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{expense ? 'Save Changes' : 'Add Expense'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
