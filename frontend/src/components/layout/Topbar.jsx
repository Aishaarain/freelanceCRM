import { Menu, Search, LogOut, Bell } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Topbar({ onOpenMobile }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-white/80 bg-soft/75 px-4 py-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button className="rounded-2xl bg-white p-3 text-ink shadow-card lg:hidden" onClick={onOpenMobile}>
            <Menu size={20} />
          </button>
          <div className="hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card md:flex">
            <Search size={18} className="text-muted" />
            <input className="w-64 bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Search clients, invoices, projects..." />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-muted shadow-card transition hover:text-primary">
            <Bell size={19} />
          </button>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-black text-ink">{user?.name || 'Velora User'}</p>
            <p className="text-xs text-muted">{user?.email || 'Logged in'}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={logout}>
            <LogOut size={16} /> Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
