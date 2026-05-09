import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { CATEGORY_COLORS, DEFAULT_CATEGORIES } from '../utils/formatters';
import toast from 'react-hot-toast';

const EMOJIS = ['🍽️','✈️','🛍️','🏠','🎬','📚','💊','🚗','⚡','💰','🏋️','🎮','🐾','☕','🎵','🏥','🛒','💈','🎁','📱'];

export default function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', emoji: '💰', color: CATEGORY_COLORS[0] });

  const open = (cat = null) => {
    setEditing(cat);
    setForm(cat ? { name: cat.name, emoji: cat.emoji, color: cat.color } : { name: '', emoji: '💰', color: CATEGORY_COLORS[0] });
    setShowModal(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) { updateCategory(editing.id, form); toast.success('Category updated!'); }
    else { addCategory(form); toast.success('Category created!'); }
    setShowModal(false);
  };

  const isDefault = (cat) => DEFAULT_CATEGORIES.some(d => d.id === cat.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Categories</h1><p className="page-sub">Manage your expense categories</p></div>
        <Button onClick={() => open()}><Plus size={16}/> New Category</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <AnimatePresence>
          {categories.map((cat, i) => (
            <motion.div key={cat.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl p-5 border border-white/[0.08] flex flex-col items-center gap-3 relative group hover:border-white/20 transition-all">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: cat.color + '22' }}>
                {cat.emoji}
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-white">{cat.name}</p>
                {isDefault(cat) && <p className="text-xs text-gray-600 mt-0.5">Default</p>}
              </div>
              <div className="w-3 h-3 rounded-full border-2 border-white/20" style={{ background: cat.color }} />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => open(cat)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-colors"><Pencil size={12}/></button>
                {!isDefault(cat) && <button onClick={() => { deleteCategory(cat.id); toast.success('Deleted'); }} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><Trash2 size={12}/></button>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="label">Name</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-glass" placeholder="e.g. Gym & Fitness" />
          </div>
          <div>
            <label className="label">Emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map(e => <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all ${form.emoji === e ? 'bg-violet-500/30 border border-violet-500/50' : 'bg-white/[0.04] border border-white/10 hover:bg-white/[0.08]'}`}>{e}</button>)}
            </div>
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map(c => <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110' : 'hover:scale-110'}`}
                style={{ background: c }} />)}
            </div>
          </div>
          <div className="flex gap-3"><Button variant="secondary" type="button" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit" className="flex-1">{editing ? 'Save' : 'Create'}</Button></div>
        </form>
      </Modal>
    </div>
  );
}
