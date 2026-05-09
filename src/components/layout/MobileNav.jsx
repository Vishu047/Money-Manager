import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, Users, Target, Settings } from 'lucide-react';

const TABS = [
  { to: '/', icon: LayoutDashboard, label: 'Home', end: true },
  { to: '/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/groups', icon: Users, label: 'Groups' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-white/[0.08] rounded-none">
      <div className="flex">
        {TABS.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end} className="flex-1"
            children={({ isActive }) => (
              <div className={`flex flex-col items-center gap-1 py-3 transition-colors ${isActive ? 'text-violet-400' : 'text-gray-500'}`}>
                <Icon size={20} />
                <span className="text-[10px] font-medium">{label}</span>
              </div>
            )}
          />
        ))}
      </div>
    </nav>
  );
}
