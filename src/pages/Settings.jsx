import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import Button from '../components/ui/Button';
import { CURRENCIES } from '../utils/formatters';
import { Sun, Moon, Download, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { currentUser, logout } = useAuth();
  const { currency, setCurrency, expenses } = useFinance();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const exportData = () => {
    const data = JSON.stringify({ expenses }, null, 2);
    const a = document.createElement('a');
    a.href = 'data:application/json,' + encodeURIComponent(data);
    a.download = 'money-manager-export.json';
    a.click();
    toast.success('Data exported!');
  };

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="page-header">Settings</h1><p className="page-sub">Manage your preferences</p></div>

      {[
        {
          title: 'Profile',
          content: (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                {currentUser?.displayName?.charAt(0) || currentUser?.email?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="font-semibold text-white">{currentUser?.displayName || 'User'}</p>
                <p className="text-sm text-gray-500">{currentUser?.email}</p>
              </div>
            </div>
          )
        },
        {
          title: 'Appearance',
          content: (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Theme</p>
                <p className="text-xs text-gray-500">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</p>
              </div>
              <button onClick={toggleTheme} className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${theme === 'dark' ? 'bg-violet-600' : 'bg-gray-600'}`}>
                <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 flex items-center justify-center ${theme === 'dark' ? 'translate-x-8' : 'translate-x-1'}`}>
                  {theme === 'dark' ? <Moon size={10} className="text-violet-600" /> : <Sun size={10} className="text-amber-500" />}
                </span>
              </button>
            </div>
          )
        },
        {
          title: 'Currency',
          content: (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Default Currency</p>
                <p className="text-xs text-gray-500">Used for displaying amounts</p>
              </div>
              <select value={currency} onChange={e => { setCurrency(e.target.value); toast.success('Currency updated!'); }} className="select-glass w-32">
                {Object.values(CURRENCIES).map(c => <option key={c.code} value={c.code} className="bg-gray-900">{c.symbol} {c.code}</option>)}
              </select>
            </div>
          )
        },
        {
          title: 'Data',
          content: (
            <div className="space-y-3">
              <Button variant="secondary" onClick={exportData} className="w-full justify-center"><Download size={16}/> Export All Data (JSON)</Button>
              <Button variant="danger" onClick={handleLogout} className="w-full justify-center"><Trash2 size={16}/> Sign Out</Button>
            </div>
          )
        },
      ].map(({ title, content }, i) => (
        <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
          className="glass rounded-2xl p-6 border border-white/[0.08]">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">{title}</h2>
          {content}
        </motion.div>
      ))}
    </div>
  );
}
