import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { calculateGroupBalances, simplifyDebts } from '../utils/splitCalculator';

const GroupContext = createContext();
export const useGroups = () => useContext(GroupContext);

const GROUP_TYPES = ['Trip', 'Home', 'Office', 'Friends', 'Other'];
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

export function GroupProvider({ children }) {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState([]);
  const [groupExpenses, setGroupExpenses] = useState({});
  const [loading, setLoading] = useState(true);

  const storageKey = currentUser ? `groups_v2_${currentUser.uid}` : null;

  useEffect(() => {
    if (currentUser && storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const { groups: g, expenses: e } = JSON.parse(saved);
          setGroups(g || []);
          setGroupExpenses(e || {});
        }
      } catch { setGroups([]); setGroupExpenses({}); }
    } else {
      setGroups([]); setGroupExpenses({});
    }
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && storageKey && !loading) {
      localStorage.setItem(storageKey, JSON.stringify({ groups, expenses: groupExpenses }));
    }
  }, [groups, groupExpenses, currentUser, loading]);

  // --- Groups CRUD ---
  const createGroup = (data) => {
    const me = { id: currentUser.uid, name: currentUser.displayName || currentUser.email, email: currentUser.email, isOwner: true };
    const newGroup = {
      id: Date.now().toString(),
      ...data,
      members: [me, ...(data.members || [])],
      createdAt: new Date().toISOString(),
      createdBy: currentUser.uid,
      isSettled: false,
      totalSpend: 0,
    };
    setGroups(g => [newGroup, ...g]);
    setGroupExpenses(e => ({ ...e, [newGroup.id]: [] }));
    return newGroup;
  };

  const updateGroup = (id, updates) => setGroups(g => g.map(gr => gr.id === id ? { ...gr, ...updates } : gr));
  const deleteGroup = (id) => {
    setGroups(g => g.filter(gr => gr.id !== id));
    setGroupExpenses(e => { const n = { ...e }; delete n[id]; return n; });
  };

  const addMember = (groupId, member) => {
    setGroups(g => g.map(gr => gr.id === groupId ? {
      ...gr,
      members: [...gr.members, { ...member, id: member.id || Date.now().toString() }]
    } : gr));
  };

  // --- Group Expenses ---
  const addGroupExpense = (groupId, expense) => {
    const newExp = { ...expense, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setGroupExpenses(e => ({ ...e, [groupId]: [newExp, ...(e[groupId] || [])] }));
    setGroups(g => g.map(gr => gr.id === groupId ? {
      ...gr, totalSpend: (gr.totalSpend || 0) + Number(expense.amount)
    } : gr));
    return newExp;
  };

  const deleteGroupExpense = (groupId, expId) => {
    const exp = (groupExpenses[groupId] || []).find(e => e.id === expId);
    setGroupExpenses(e => ({ ...e, [groupId]: (e[groupId] || []).filter(ex => ex.id !== expId) }));
    if (exp) setGroups(g => g.map(gr => gr.id === groupId ? {
      ...gr, totalSpend: Math.max(0, (gr.totalSpend || 0) - Number(exp.amount))
    } : gr));
  };

  // --- Settlements ---
  const settleDebt = (groupId, settlement) => {
    const settleExpense = {
      id: Date.now().toString(),
      amount: settlement.amount,
      description: `Settlement: ${settlement.fromName} → ${settlement.toName}`,
      paidBy: settlement.from,
      splits: [{ memberId: settlement.to, share: settlement.amount }],
      isSettlement: true,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };
    setGroupExpenses(e => ({ ...e, [groupId]: [settleExpense, ...(e[groupId] || [])] }));
  };

  // --- Computed ---
  const getGroupBalances = (groupId) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return {};
    const expenses = groupExpenses[groupId] || [];
    return calculateGroupBalances(expenses, group.members);
  };

  const getSettlements = (groupId) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return [];
    const balances = getGroupBalances(groupId);
    const txs = simplifyDebts(balances);
    return txs.map(tx => ({
      ...tx,
      fromName: group.members.find(m => m.id === tx.from)?.name || tx.from,
      toName: group.members.find(m => m.id === tx.to)?.name || tx.to,
    }));
  };

  const value = {
    groups, groupExpenses, loading, GROUP_TYPES, CURRENCIES,
    createGroup, updateGroup, deleteGroup, addMember,
    addGroupExpense, deleteGroupExpense, settleDebt,
    getGroupBalances, getSettlements,
  };

  return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
}
