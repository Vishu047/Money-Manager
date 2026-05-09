import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Bell, Plus, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ title, onAddExpense }) {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const initial = currentUser?.displayName?.charAt(0)?.toUpperCase() || currentUser?.email?.charAt(0)?.toUpperCase() || 'U';

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 glass rounded-none backdrop-blur-2xl"
      style={{ borderBottom: '1px solid var(--color-border)' }}
    >
      <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{title}</h1>

      <div className="flex items-center gap-2">
        {/* Quick Add */}
        <motion.button whileTap={{ scale: 0.95 }} onClick={onAddExpense}
          className="btn-primary text-sm px-3 py-2 hidden sm:flex">
          <Plus size={16} /> Add Expense
        </motion.button>

        {/* Notifications */}
        <button className="btn-ghost relative p-2.5">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full" />
        </button>

        {/* Theme Toggle — animated sun ↔ moon */}
        <button
          onClick={toggleTheme}
          className="btn-ghost p-2.5 relative overflow-hidden"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle theme"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span key="sun"
                initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0,   opacity: 1, scale: 1 }}
                exit={{    rotate:  90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="block"
              >
                <Sun size={18} className="text-amber-400" />
              </motion.span>
            ) : (
              <motion.span key="moon"
                initial={{ rotate: 90,  opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0,   opacity: 1, scale: 1 }}
                exit={{    rotate: -90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="block"
              >
                <Moon size={18} className="text-violet-400" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Avatar Dropdown */}
        <div className="relative">
          <button onClick={() => setShowMenu(s => !s)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl glass"
            style={{ border: '1px solid var(--color-border)' }}>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
              {initial}
            </div>
            <span className="text-sm font-medium hidden md:block max-w-[120px] truncate" style={{ color: 'var(--color-text)' }}>
              {currentUser?.displayName || currentUser?.email?.split('@')[0]}
            </span>
            <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
          </button>

          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 glass rounded-xl py-1 shadow-xl shadow-black/30 z-50"
                style={{ border: '1px solid var(--color-border)' }}
              >
                <button onClick={() => { navigate('/settings'); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--color-text-muted)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-surface-2)'; e.currentTarget.style.color = 'var(--color-text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--color-text-muted)'; }}>
                  <User size={15} /> Profile & Settings
                </button>
                <div className="my-1" style={{ borderTop: '1px solid var(--color-border)' }} />
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-red-400 hover:text-red-300 hover:bg-red-500/10">
                  <LogOut size={15} /> Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
