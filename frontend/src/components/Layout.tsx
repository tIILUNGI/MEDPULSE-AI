import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import {
  Activity,
  BarChart3,
  Brain,
  Database,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { LanguageSwitcher, useI18n } from '../i18n';
import { LogoLockup } from './Logo';

const nav = [
  { to: '/app', key: 'nav.overview', icon: LayoutDashboard, end: true },
  { to: '/app/global-health', key: 'nav.globalHealth', icon: Globe },
  { to: '/app/predictive', key: 'nav.predictive', icon: Activity },
  { to: '/app/efficiency', key: 'nav.efficiency', icon: BarChart3 },
  { to: '/app/resources', key: 'nav.resources', icon: Database },
  { to: '/app/assistant', key: 'nav.assistant', icon: Brain },
  { to: '/app/reports', key: 'nav.reports', icon: FileText },
  { to: '/app/settings', key: 'nav.settings', icon: Settings },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const current = nav.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))) || nav[0];
  const initials = (user?.full_name || user?.email || 'MP')
    .split(/[\s@]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#182230]">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0B1220] text-white transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between border-b border-white/10 px-5 py-5">
          <LogoLockup dark size={34} subtitle={t('app.platform')} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-white/60 hover:text-white md:hidden"
            aria-label={t('app.close')}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {nav.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-[#2563EB]/20 text-white'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={16} /> {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs text-white/60">
          <div className="mb-2 flex items-center gap-2">
            <ShieldAlert size={14} className="text-amber-400" /> {t('app.dataDriven')}
          </div>
          <div className="truncate">{user?.email}</div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="mt-3 flex items-center gap-2 text-white/80 hover:text-white"
          >
            <LogOut size={14} /> {t('app.logout')}
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 md:hidden"
            aria-label={t('app.menu')}
          >
            <Menu size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="hidden text-[11px] uppercase tracking-wide text-slate-400 sm:block">{t('app.breadcrumb')}</div>
            <div className="truncate text-sm font-semibold text-slate-800 sm:text-base">{t(current.key)}</div>
          </div>
          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <LanguageSwitcher />
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> {t('app.noInvented')}
            </div>
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0B1220] text-[11px] font-semibold text-white">
                {initials}
              </div>
              <div className="hidden min-w-0 text-xs lg:block">
                <div className="truncate font-medium text-slate-700">{user?.full_name}</div>
                <div className="truncate text-slate-400">{user?.role}</div>
              </div>
            </div>
          </div>
        </header>
        <div className="p-4 md:p-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

