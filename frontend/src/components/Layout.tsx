import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Boxes, LayoutDashboard, LogOut, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/assets', label: 'Aset IT', icon: Boxes, end: false },
  { to: '/tickets', label: 'Tiket maintenance', icon: Wrench, end: false },
];

const TITLES: Record<string, string> = { '/': 'Dashboard', '/assets': 'Aset IT', '/tickets': 'Tiket maintenance' };

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-14 shrink-0 flex-col border-r border-slate-200 bg-white md:w-56">
        <div className="flex h-12 items-center gap-2 border-b border-slate-200 px-3.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white">
            <Boxes size={14} />
          </span>
          <span className="hidden text-sm font-semibold md:inline">IT Asset Desk</span>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={label}
              className={({ isActive }) =>
                `flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors ${
                  isActive ? 'bg-slate-900 font-medium text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
              <Icon size={16} className="shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <h1 className="text-sm font-semibold">{TITLES[pathname] ?? 'IT Asset Desk'}</h1>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium">{user?.fullName}</p>
              <p className="text-xs text-slate-500">{user?.role === 'Admin' ? 'Admin / IT Support' : 'Staff'}</p>
            </div>
            <button className="btn-icon" onClick={logout} title="Keluar" aria-label="Keluar">
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
