import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import MobileNav from './MobileNav';
import ExpenseModal from '../features/ExpenseModal';
import { Toaster } from 'react-hot-toast';

const PAGE_TITLES = {
  '/': 'Dashboard', '/expenses': 'Expenses', '/budget': 'Budget',
  '/analytics': 'Analytics', '/groups': 'Groups', '/goals': 'Goals',
  '/categories': 'Categories', '/settings': 'Settings',
};

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const { pathname } = useLocation();

  const title = PAGE_TITLES[pathname] || PAGE_TITLES[Object.keys(PAGE_TITLES).find(k => pathname.startsWith(k) && k !== '/') || '/'];

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Toaster position="top-right" toastOptions={{
        style: { background: 'rgba(15,15,26,0.95)', color: '#fff', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', backdropFilter: 'blur(20px)' },
        success: { iconTheme: { primary: '#8b5cf6', secondary: '#fff' } },
      }} />

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Navbar title={title} onAddExpense={() => setShowExpenseModal(true)} />
        <main className="flex-1 overflow-y-auto p-6 pb-24 md:pb-6 space-y-6">
          <Outlet />
        </main>
        <MobileNav />
      </div>

      <ExpenseModal isOpen={showExpenseModal} onClose={() => setShowExpenseModal(false)} />
    </div>
  );
}
