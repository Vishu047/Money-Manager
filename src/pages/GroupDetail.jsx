import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, UserPlus, Trash2, Check } from 'lucide-react';
import { useGroups } from '../contexts/GroupContext';
import { useAuth } from '../contexts/AuthContext';
import SplitModal from '../components/features/SplitModal';
import SettlementCard from '../components/features/SettlementCard';
import ChartSwitcher from '../components/charts/ChartSwitcher';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency, formatDate, DEFAULT_CATEGORIES } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { groups, groupExpenses, addGroupExpense, deleteGroupExpense, addMember, getSettlements, settleDebt } = useGroups();

  const group = groups.find(g => g.id === id);
  const expenses = groupExpenses[id] || [];
  const settlements = group ? getSettlements(id) : [];

  const [showAddExp, setShowAddExp] = useState(false);
  const [showSplit, setShowSplit] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [pendingExp, setPendingExp] = useState(null);
  const [expForm, setExpForm] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [memberForm, setMemberForm] = useState({ name: '', email: '' });

  if (!group) return <div className="text-gray-400 p-8 text-center">Group not found. <button onClick={() => navigate('/groups')} className="text-violet-400">Go back</button></div>;

  const catData = expenses.filter(e => !e.isSettlement).reduce((acc, e) => {
    const found = acc.find(a => a.name === e.description);
    if (found) found.amount += Number(e.amount);
    else acc.push({ name: e.description || 'Expense', amount: Number(e.amount) });
    return acc;
  }, []).slice(0, 8);

  const handleExpSubmit = (e) => {
    e.preventDefault();
    if (!expForm.amount || !expForm.description) return;
    setPendingExp(expForm);
    setShowAddExp(false);
    setShowSplit(true);
  };

  const handleSplitConfirm = ({ paidBy, splits }) => {
    addGroupExpense(id, { ...pendingExp, paidBy, splits, currency: group.currency });
    toast.success('Expense added!');
    setPendingExp(null);
    setExpForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleSettle = (s) => {
    settleDebt(id, s);
    toast.success(`Settlement recorded: ${formatCurrency(s.amount, group.currency)}`);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    addMember(id, { ...memberForm, id: Date.now().toString() });
    toast.success('Member added!');
    setShowAddMember(false);
    setMemberForm({ name: '', email: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/groups')} className="btn-ghost p-2"><ArrowLeft size={18}/></button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-3xl">{group.emoji}</span>
          <div>
            <h1 className="page-header">{group.name}</h1>
            <p className="page-sub capitalize">{group.type} · {group.currency} · {group.members.length} members</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowAddMember(true)}><UserPlus size={14}/> Add Member</Button>
          <Button size="sm" onClick={() => setShowAddExp(true)}><Plus size={14}/> Add Expense</Button>
        </div>
      </div>

      {/* Who Owes Whom */}
      {settlements.length > 0 && (
        <div className="glass rounded-2xl p-5 border border-white/[0.08]">
          <h3 className="font-semibold text-white mb-4">Settlements Needed</h3>
          <div className="space-y-2">
            {settlements.map((s, i) => <SettlementCard key={i} settlement={s} onSettle={handleSettle} currency={group.currency} />)}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense List */}
        <div className="glass rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <h3 className="font-semibold text-white">Expenses ({expenses.filter(e => !e.isSettlement).length})</h3>
          </div>
          {expenses.filter(e => !e.isSettlement).length === 0 ? (
            <EmptyState icon={Plus} title="No expenses yet" description="Add the first expense for this group" />
          ) : (
            <div className="divide-y divide-white/[0.04] max-h-96 overflow-y-auto">
              {expenses.filter(e => !e.isSettlement).map((exp, i) => {
                const payer = group.members.find(m => m.id === exp.paidBy);
                return (
                  <div key={exp.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02] group">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{exp.description}</p>
                      <p className="text-xs text-gray-500">{formatDate(exp.date)} · Paid by {payer?.name || 'Unknown'}</p>
                    </div>
                    <span className="text-sm font-bold text-white whitespace-nowrap">{formatCurrency(exp.amount, group.currency)}</span>
                    <button onClick={() => { deleteGroupExpense(id, exp.id); toast.success('Removed'); }}
                      className="p-1.5 text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chart */}
        {catData.length > 0 && <ChartSwitcher data={catData} dataKey="amount" nameKey="name" title="Expense Breakdown" />}
      </div>

      {/* Members */}
      <div className="glass rounded-2xl p-5 border border-white/[0.08]">
        <h3 className="font-semibold text-white mb-4">Members</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {group.members.map(m => (
            <div key={m.id} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {m.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="min-w-0"><p className="text-xs font-medium text-white truncate">{m.name}</p>{m.isOwner && <p className="text-[10px] text-violet-400">Owner</p>}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Expense Modal */}
      <Modal isOpen={showAddExp} onClose={() => setShowAddExp(false)} title="Add Group Expense">
        <form onSubmit={handleExpSubmit} className="space-y-4">
          <div><label className="label">Description</label><input required value={expForm.description} onChange={e => setExpForm(f => ({ ...f, description: e.target.value }))} className="input-glass" placeholder="e.g. Hotel booking" /></div>
          <div><label className="label">Amount ({group.currency})</label><input required type="number" min="0.01" step="0.01" value={expForm.amount} onChange={e => setExpForm(f => ({ ...f, amount: e.target.value }))} className="input-glass" placeholder="0.00" /></div>
          <div><label className="label">Date</label><input type="date" value={expForm.date} onChange={e => setExpForm(f => ({ ...f, date: e.target.value }))} className="input-glass" /></div>
          <div className="flex gap-3"><Button variant="secondary" type="button" className="flex-1" onClick={() => setShowAddExp(false)}>Cancel</Button><Button type="submit" className="flex-1">Next: Split →</Button></div>
        </form>
      </Modal>

      <SplitModal isOpen={showSplit} onClose={() => setShowSplit(false)} amount={Number(pendingExp?.amount || 0)} members={group.members} currency={group.currency} onConfirm={handleSplitConfirm} />

      {/* Add Member Modal */}
      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member">
        <form onSubmit={handleAddMember} className="space-y-4">
          <div><label className="label">Name</label><input required value={memberForm.name} onChange={e => setMemberForm(f => ({ ...f, name: e.target.value }))} className="input-glass" placeholder="Friend's name" /></div>
          <div><label className="label">Email (Optional)</label><input type="email" value={memberForm.email} onChange={e => setMemberForm(f => ({ ...f, email: e.target.value }))} className="input-glass" placeholder="friend@email.com" /></div>
          <div className="flex gap-3"><Button variant="secondary" type="button" className="flex-1" onClick={() => setShowAddMember(false)}>Cancel</Button><Button type="submit" className="flex-1">Add Member</Button></div>
        </form>
      </Modal>
    </div>
  );
}
