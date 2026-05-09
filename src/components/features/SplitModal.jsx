import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { splitEqually, splitByPercentage, splitByShares, splitUnequally } from '../../utils/splitCalculator';
import { formatCurrency } from '../../utils/formatters';

const MODES = [
  { id: 'equal', label: 'Equal' },
  { id: 'unequal', label: 'Exact' },
  { id: 'percentage', label: '%' },
  { id: 'shares', label: 'Shares' },
];

export default function SplitModal({ isOpen, onClose, amount = 0, members = [], onConfirm, currency = 'INR' }) {
  const [mode, setMode] = useState('equal');
  const [splits, setSplits] = useState([]);
  const [paidBy, setPaidBy] = useState('');

  useEffect(() => {
    if (members.length && isOpen) {
      setPaidBy(members[0]?.id || '');
      initSplits(mode);
    }
  }, [members, isOpen, amount]);

  const initSplits = (m) => {
    const base = members.map(mem => ({ ...mem, memberId: mem.id, share: 0, percentage: Math.floor(100 / members.length), shares: 1, included: true }));
    if (m === 'equal') setSplits(splitEqually(amount, base));
    else setSplits(base);
  };

  const handleModeChange = (m) => { setMode(m); initSplits(m); };

  const updateSplit = (id, key, value) => setSplits(s => s.map(sp => sp.memberId === id ? { ...sp, [key]: value } : sp));

  const computedSplits = () => {
    const active = splits.filter(s => s.included);
    if (!active.length) return splits;
    switch (mode) {
      case 'equal': return [...splitEqually(amount, active), ...splits.filter(s => !s.included).map(s => ({ ...s, share: 0 }))];
      case 'percentage': return splitByPercentage(amount, splits).splits;
      case 'shares': return splitByShares(amount, splits);
      default: return splits;
    }
  };

  const computed = computedSplits();
  const total = computed.reduce((s, sp) => s + (Number(sp.share) || 0), 0);
  const diff = Math.abs(total - amount);
  const isValid = diff < 0.02;

  const handleConfirm = () => {
    if (!isValid) return;
    onConfirm?.({ paidBy, splits: computed.map(s => ({ memberId: s.memberId, name: s.name, share: Number(s.share) })) });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Split ${formatCurrency(amount, currency)}`} size="md">
      <div className="space-y-5">
        {/* Mode Tabs */}
        <div className="flex gap-1 bg-white/[0.04] p-1 rounded-xl">
          {MODES.map(m => (
            <button key={m.id} onClick={() => handleModeChange(m.id)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${mode === m.id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Paid By */}
        <div>
          <label className="label">Paid By</label>
          <select value={paidBy} onChange={e => setPaidBy(e.target.value)} className="select-glass">
            {members.map(m => <option key={m.id} value={m.id} className="bg-gray-900">{m.name}</option>)}
          </select>
        </div>

        {/* Member Splits */}
        <div className="space-y-2">
          <label className="label">Split Details</label>
          {splits.map((sp, i) => {
            const disp = computed.find(c => c.memberId === sp.memberId);
            return (
              <div key={sp.memberId} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {sp.name?.charAt(0)?.toUpperCase()}
                </div>
                <span className="flex-1 text-sm text-gray-300">{sp.name}</span>

                {mode === 'equal' && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={sp.included !== false} onChange={e => updateSplit(sp.memberId, 'included', e.target.checked)} className="accent-violet-500" />
                    <span className="text-sm text-white font-semibold">{formatCurrency(disp?.share || 0, currency)}</span>
                  </label>
                )}
                {mode === 'unequal' && (
                  <input type="number" min="0" step="0.01" value={sp.share || ''} onChange={e => updateSplit(sp.memberId, 'share', e.target.value)}
                    className="input-glass w-28 py-1.5 text-sm text-right" placeholder="0.00" />
                )}
                {mode === 'percentage' && (
                  <div className="flex items-center gap-1">
                    <input type="number" min="0" max="100" value={sp.percentage || ''} onChange={e => updateSplit(sp.memberId, 'percentage', Number(e.target.value))}
                      className="input-glass w-16 py-1.5 text-sm text-right" />
                    <span className="text-gray-500 text-sm">%</span>
                    <span className="text-xs text-gray-400 w-20 text-right">{formatCurrency(disp?.share || 0, currency)}</span>
                  </div>
                )}
                {mode === 'shares' && (
                  <div className="flex items-center gap-1">
                    <input type="number" min="1" value={sp.shares || 1} onChange={e => updateSplit(sp.memberId, 'shares', Number(e.target.value))}
                      className="input-glass w-16 py-1.5 text-sm text-right" />
                    <span className="text-gray-500 text-sm">shares</span>
                    <span className="text-xs text-gray-400 w-20 text-right">{formatCurrency(disp?.share || 0, currency)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Validation */}
        <div className={`text-sm text-center py-2 px-3 rounded-lg ${isValid ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
          {isValid ? '✓ Split balanced' : `Difference: ${formatCurrency(diff, currency)} — adjust to balance`}
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleConfirm} disabled={!isValid}>Confirm Split</Button>
        </div>
      </div>
    </Modal>
  );
}
