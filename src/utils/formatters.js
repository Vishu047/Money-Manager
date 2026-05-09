// Currency definitions
export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
};

export const formatCurrency = (amount, currency = 'INR') => {
  const curr = CURRENCIES[currency] || CURRENCIES.INR;
  return new Intl.NumberFormat(curr.locale, {
    style: 'currency',
    currency: curr.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

export const formatCompact = (amount, currency = 'INR') => {
  const curr = CURRENCIES[currency] || CURRENCIES.INR;
  if (Math.abs(amount) >= 100000) return `${curr.symbol}${(amount / 100000).toFixed(1)}L`;
  if (Math.abs(amount) >= 1000) return `${curr.symbol}${(amount / 1000).toFixed(1)}K`;
  return formatCurrency(amount, currency);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
};

export const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(date);
};

export const formatPercent = (value, total) => {
  if (!total) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

export const getMonthLabel = (dateStr) => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' }).format(date);
};

export const CATEGORY_COLORS = [
  '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#f97316', '#84cc16',
];

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', emoji: '🍽️', color: '#ef4444' },
  { id: 'travel', name: 'Travel', emoji: '✈️', color: '#3b82f6' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️', color: '#ec4899' },
  { id: 'hostel', name: 'Hostel/Rent', emoji: '🏠', color: '#f97316' },
  { id: 'entertainment', name: 'Entertainment', emoji: '🎬', color: '#8b5cf6' },
  { id: 'education', name: 'Education', emoji: '📚', color: '#06b6d4' },
  { id: 'health', name: 'Health', emoji: '💊', color: '#10b981' },
  { id: 'transport', name: 'Transport', emoji: '🚗', color: '#f59e0b' },
  { id: 'utilities', name: 'Utilities', emoji: '⚡', color: '#6366f1' },
  { id: 'other', name: 'Other', emoji: '💰', color: '#64748b' },
];
