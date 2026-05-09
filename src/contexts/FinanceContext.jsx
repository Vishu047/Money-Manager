import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { DEFAULT_CATEGORIES } from '../utils/formatters';

const FinanceContext = createContext();

export function useFinance() {
  return useContext(FinanceContext);
}

const defaultState = () => ({
  expenses: [],
  budget: { total: 0, categories: {}, currency: 'INR' },
  categories: DEFAULT_CATEGORIES,
  goals: [],
  recurring: [],
  currency: 'INR',
});

export function FinanceProvider({ children }) {
  const { currentUser } = useAuth();
  const [state, setState] = useState(defaultState());
  const [loading, setLoading] = useState(true);

  const storageKey = currentUser ? `finance_v2_${currentUser.uid}` : null;

  useEffect(() => {
    if (currentUser && storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          setState({ ...defaultState(), ...parsed });
        } else {
          setState(defaultState());
        }
      } catch { setState(defaultState()); }
    } else {
      setState(defaultState());
    }
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && storageKey && !loading) {
      localStorage.setItem(storageKey, JSON.stringify(state));
    }
  }, [state, currentUser, loading]);

  // --- Expenses ---
  const addExpense = (expense) => {
    const newExp = { ...expense, id: Date.now().toString(), createdAt: new Date().toISOString(), date: expense.date || new Date().toISOString().split('T')[0] };
    setState(s => ({ ...s, expenses: [newExp, ...s.expenses] }));
    return newExp;
  };

  const updateExpense = (id, updates) => {
    setState(s => ({ ...s, expenses: s.expenses.map(e => e.id === id ? { ...e, ...updates } : e) }));
  };

  const deleteExpense = (id) => {
    setState(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));
  };

  // --- Budget ---
  const updateBudget = (newBudget) => setState(s => ({ ...s, budget: { ...s.budget, ...newBudget } }));

  // --- Categories ---
  const addCategory = (cat) => setState(s => ({ ...s, categories: [...s.categories, { ...cat, id: Date.now().toString() }] }));
  const updateCategory = (id, updates) => setState(s => ({ ...s, categories: s.categories.map(c => c.id === id ? { ...c, ...updates } : c) }));
  const deleteCategory = (id) => setState(s => ({ ...s, categories: s.categories.filter(c => c.id !== id) }));

  // --- Goals ---
  const addGoal = (goal) => setState(s => ({ ...s, goals: [...s.goals, { ...goal, id: Date.now().toString(), contributions: [], createdAt: new Date().toISOString() }] }));
  const addContribution = (goalId, amount) => {
    setState(s => ({
      ...s,
      goals: s.goals.map(g => g.id === goalId ? {
        ...g,
        contributions: [...(g.contributions || []), { amount: Number(amount), date: new Date().toISOString() }]
      } : g),
    }));
  };
  const deleteGoal = (id) => setState(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) }));

  // --- Recurring ---
  const addRecurring = (rec) => setState(s => ({ ...s, recurring: [...s.recurring, { ...rec, id: Date.now().toString(), createdAt: new Date().toISOString() }] }));
  const deleteRecurring = (id) => setState(s => ({ ...s, recurring: s.recurring.filter(r => r.id !== id) }));

  // --- Currency ---
  const setCurrency = (currency) => setState(s => ({ ...s, currency }));

  // --- Computed ---
  const getTotalExpenses = (month) => {
    let filtered = state.expenses;
    if (month) filtered = filtered.filter(e => e.date?.startsWith(month));
    return filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  };

  const getExpensesByCategory = (month) => {
    let filtered = state.expenses;
    if (month) filtered = filtered.filter(e => e.date?.startsWith(month));
    return filtered.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + Number(e.amount);
      return acc;
    }, {});
  };

  const getMonthlyTrend = () => {
    const months = {};
    state.expenses.forEach(e => {
      const month = e.date?.substring(0, 7);
      if (month) months[month] = (months[month] || 0) + Number(e.amount);
    });
    return Object.entries(months).sort(([a], [b]) => a.localeCompare(b))
      .slice(-6).map(([month, amount]) => ({ month, amount }));
  };

  const value = {
    ...state,
    loading,
    addExpense, updateExpense, deleteExpense,
    updateBudget,
    addCategory, updateCategory, deleteCategory,
    addGoal, addContribution, deleteGoal,
    addRecurring, deleteRecurring,
    setCurrency,
    getTotalExpenses, getExpensesByCategory, getMonthlyTrend,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
