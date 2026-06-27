import { NavLink } from 'react-router-dom';
import { BarChart3, Bot, Brain, BriefcaseBusiness, ChevronLeft, ChevronRight, FileText, Home, MessageSquareText, Receipt, Settings, ShieldAlert, Users } from 'lucide-react';
import clsx from 'clsx';

const nav = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'Clients', to: '/clients', icon: Users },
  { label: 'Projects', to: '/projects', icon: BriefcaseBusiness },
  { label: 'Invoices', to: '/invoices', icon: Receipt },
  { label: 'Interactions', to: '/interactions', icon: MessageSquareText },
  { label: 'Risk Center', to: '/risk', icon: ShieldAlert },
  { label: 'AI Proposal', to: '/ai/proposal', icon: Bot },
  { label: 'AI Follow-up', to: '/ai/follow-up', icon: FileText },
  { label: 'AI Insights', to: '/ai/insights', icon: Brain },
  { label: 'AI Content', to: '/ai/content', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  return (
    <>
      <div className={clsx('fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden', mobileOpen ? 'block' : 'hidden')} onClick={onCloseMobile} />
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/80 bg-white/85 shadow-card backdrop-blur-xl transition-all duration-300',
        collapsed ? 'w-24' : 'w-72',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex h-20 items-center justify-between px-5">
          <NavLink to="/dashboard" className="flex items-center gap-3" onClick={onCloseMobile}>
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-primary via-cyan to-pink text-lg font-black text-white shadow-lg shadow-primary/20">
              V
            </div>
            {!collapsed ? (
              <div>
                <p className="text-lg font-black text-ink">Velora</p>
                <p className="text-xs font-bold text-muted">AI CRM</p>
              </div>
            ) : null}
          </NavLink>
          <button className="hidden rounded-full p-2 text-muted hover:bg-soft hover:text-primary lg:block" onClick={onToggle}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-3">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) => clsx(
                'group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition',
                isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted hover:bg-soft hover:text-primary',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={20} />
              {!collapsed ? <span>{item.label}</span> : null}
            </NavLink>
          ))}
        </nav>

        <div className="p-4">
          {!collapsed ? (
            <div className="rounded-3xl bg-gradient-to-br from-primary to-purple p-4 text-white shadow-lg shadow-primary/20">
              <p className="text-xs font-bold opacity-80">Portfolio-ready</p>
              <p className="mt-1 text-sm font-black">AI SaaS Dashboard</p>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}
