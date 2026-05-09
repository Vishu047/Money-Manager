import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Users, ArrowRight, Trash2 } from 'lucide-react';
import { useGroups } from '../contexts/GroupContext';
import GroupCard from '../components/features/GroupCard';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const EMOJIS = ['🌍','🏖️','🏔️','🎉','🍕','🚀','🏠','💼','🎒','🚗'];
const CURRENCIES = ['INR','USD','EUR','GBP'];

export default function Groups() {
  const { groups, createGroup, deleteGroup, GROUP_TYPES } = useGroups();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Trip', currency: 'INR', emoji: '🌍', description: '' });

  const handleCreate = (e) => {
    e.preventDefault();
    const g = createGroup(form);
    toast.success('Group created!');
    setShowCreate(false);
    setForm({ name: '', type: 'Trip', currency: 'INR', emoji: '🌍', description: '' });
    navigate(`/groups/${g.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Groups & Trips</h1><p className="page-sub">Split expenses with friends</p></div>
        <Button onClick={() => setShowCreate(true)}><Plus size={16}/> New Group</Button>
      </div>

      {groups.length === 0 ? (
        <EmptyState icon={Users} title="No groups yet" description="Create a trip or group to start splitting expenses with friends"
          action={<Button onClick={() => setShowCreate(true)}><Plus size={15}/> Create Group</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {groups.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="relative group/card">
              <GroupCard group={g} onClick={() => navigate(`/groups/${g.id}`)} />
              <button onClick={(e) => { e.stopPropagation(); deleteGroup(g.id); toast.success('Group deleted'); }}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover/card:opacity-100 transition-all">
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Group / Trip">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map(e => <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-all ${form.emoji === e ? 'bg-violet-500/30 border border-violet-500/50' : 'bg-white/[0.04] border border-white/10'}`}>{e}</button>)}
            </div>
          </div>
          <div><label className="label">Group Name</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-glass" placeholder="e.g. Goa Trip 2025" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="select-glass">
                {GROUP_TYPES.map(t => <option key={t} value={t} className="bg-gray-900">{t}</option>)}
              </select>
            </div>
            <div><label className="label">Currency</label>
              <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className="select-glass">
                {CURRENCIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Description (Optional)</label><input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-glass" placeholder="Where are you going?" /></div>
          <div className="flex gap-3"><Button variant="secondary" type="button" className="flex-1" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit" className="flex-1">Create</Button></div>
        </form>
      </Modal>
    </div>
  );
}
