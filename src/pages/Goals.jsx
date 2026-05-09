import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Target, Coins, Trash2 } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import GoalCard from '../components/features/GoalCard';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';

const EMOJIS = ['🎯','🏠','✈️','🚗','💻','📱','🎓','💍','🏖️','💰'];

export default function Goals() {
  const { goals, addGoal, addContribution, deleteGoal, currency } = useFinance();
  const [showAdd, setShowAdd] = useState(false);
  const [contrib, setContrib] = useState({ goal: null, amount: '' });
  const [form, setForm] = useState({ name: '', target: '', deadline: '', emoji: '🎯' });

  const handleAddGoal = (e) => {
    e.preventDefault();
    addGoal(form);
    toast.success('Goal created!');
    setShowAdd(false);
    setForm({ name: '', target: '', deadline: '', emoji: '🎯' });
  };

  const handleContrib = () => {
    if (!contrib.amount || Number(contrib.amount) <= 0) return;
    addContribution(contrib.goal.id, contrib.amount);
    toast.success(`${formatCurrency(contrib.amount, currency)} added!`);
    setContrib({ goal: null, amount: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Savings Goals</h1><p className="page-sub">Track your financial milestones</p></div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> New Goal</Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet"
          description="Create your first savings goal to start tracking progress"
          action={<Button onClick={() => setShowAdd(true)}><Plus size={15}/> Create Goal</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((goal, i) => (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="relative group">
              <GoalCard goal={goal} onContribute={(g) => setContrib({ goal: g, amount: '' })} currency={currency} />
              <button onClick={() => { deleteGoal(goal.id); toast.success('Goal deleted'); }}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="New Savings Goal">
        <form onSubmit={handleAddGoal} className="space-y-4">
          <div>
            <label className="label">Emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map(e => <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-all ${form.emoji === e ? 'bg-violet-500/30 border border-violet-500/50' : 'bg-white/[0.04] border border-white/10'}`}>{e}</button>)}
            </div>
          </div>
          <div><label className="label">Name</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-glass" placeholder="e.g. New Laptop" /></div>
          <div><label className="label">Target Amount</label><input required type="number" min="1" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} className="input-glass" placeholder="0.00" /></div>
          <div><label className="label">Deadline (Optional)</label><input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} className="input-glass" /></div>
          <div className="flex gap-3"><Button variant="secondary" className="flex-1" type="button" onClick={() => setShowAdd(false)}>Cancel</Button><Button className="flex-1" type="submit">Create</Button></div>
        </form>
      </Modal>

      <Modal isOpen={!!contrib.goal} onClose={() => setContrib({ goal: null, amount: '' })} title={`Add to "${contrib.goal?.name}"`}>
        <div className="space-y-4">
          <div><label className="label">Amount</label><input autoFocus type="number" min="1" value={contrib.amount} onChange={e => setContrib(c => ({ ...c, amount: e.target.value }))} className="input-glass" placeholder="0.00" /></div>
          <div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={() => setContrib({ goal: null, amount: '' })}>Cancel</Button><Button className="flex-1" onClick={handleContrib}><Coins size={15}/> Add</Button></div>
        </div>
      </Modal>
    </div>
  );
}
