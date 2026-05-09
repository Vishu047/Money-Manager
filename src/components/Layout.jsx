import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, PieChart, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Layout = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  }

  const initial = currentUser?.displayName ? currentUser.displayName.charAt(0).toUpperCase() : (currentUser?.email ? currentUser.email.charAt(0).toUpperCase() : 'U');

  return (
    <div className="flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className="glass-panel" style={{ width: '260px', margin: '24px 0 24px 24px', padding: '24px', display: 'flex', flexDirection: 'column', borderRadius: 'var(--radius-lg)' }}>
        <div className="flex items-center" style={{ marginBottom: '40px', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'white' }}>{initial}</span>
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700' }} className="text-gradient">Money Manager</h1>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `btn nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink
            to="/expenses"
            className={({ isActive }) => `btn nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
          >
            <Receipt size={20} /> Expenses
          </NavLink>
          <NavLink
            to="/budget"
            className={({ isActive }) => `btn nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
          >
            <PieChart size={20} /> Budget
          </NavLink>
        </nav>

        <div style={{ marginTop: 'auto', marginBottom: '16px', padding: '12px', background: 'var(--bg-card)', borderRadius: '8px', fontSize: '0.875rem' }}>
          <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Logged in as</div>
          <div style={{ fontWeight: '500', wordBreak: 'break-all' }}>{currentUser?.displayName || currentUser?.email}</div>
        </div>

        <button onClick={handleLogout} className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none', background: 'transparent', color: 'var(--danger)' }}>
          <LogOut size={20} /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
