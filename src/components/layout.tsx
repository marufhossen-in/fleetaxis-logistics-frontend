import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  ChevronDown,
  Crown,
  DollarSign,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Route,
  Settings,
  ShieldCheck,
  Truck,
  User,
  X,
} from 'lucide-react';

import { cn } from '@/utils/cn';
import { Avatar, Button } from '@/components/ui';
import { Logo, ThemeToggle } from '@/components/shared';
import { PlanBadge, PlanSwitcher, UpgradeProvider, useUpgrade } from '@/components/plan';
import { useSubscription } from '@/store/SubscriptionStore';
import { useAlerts, useAuth, useUI } from '@/store/providers';
import type { SessionUser } from '@/types';

export const DRIVER_NAV = [
  { to: '/driver', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/driver/stops', label: 'Route', icon: MapPin },
  { to: '/driver/logs', label: 'Logs', icon: ShieldCheck },
  { to: '/driver/earnings', label: 'Pay', icon: DollarSign },
  { to: '/driver/more', label: 'More', icon: LayoutGrid },
];

/* ══════════════════════ Public Navbar ══════════════════════ */
const PUBLIC_LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const portal = user ? (user.role === 'dispatcher' ? '/dispatch' : '/driver') : '/auth/login';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-primary)]/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {PUBLIC_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-[var(--r-sm)] px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          {user ? (
            <Link to={portal}>
              <Button size="sm">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Button>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/auth/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/auth/signup">
                <Button size="sm">Get started</Button>
              </Link>
            </div>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="rounded-[var(--r-sm)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-[var(--r-sm)] px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
              >
                {l.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-[var(--border)]" />
            <ThemeToggle />
            {!user && (
              <div className="mt-2 flex gap-2">
                <Link to="/auth/login" className="flex-1" onClick={() => setOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link to="/auth/signup" className="flex-1" onClick={() => setOpen(false)}>
                  <Button size="sm" className="w-full">
                    Get started
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-surface)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-[var(--text-muted)]">
            Fleet &amp; shipment intelligence for modern logistics operations.
          </p>
        </div>
        {[
          { title: 'Platform', links: ['Features', 'Pricing', 'Tracking', 'Integrations'] },
          { title: 'Company', links: ['About', 'Help Center', 'Careers', 'Contact'] },
          { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Status'] },
        ].map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-sm text-[var(--text-muted)] transition hover:text-[var(--text-primary)]">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--border)] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© 2026 FleetAxis Logistics. Doc FA-FE-2026-001.</p>
          <p>LGT-FE-BP-2026 · v1.0.0 · Frontend demo (mock data)</p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/* ══════════════════════ Dispatcher Shell ══════════════════════ */
type NavItem = {
  to: string;
  label: string;
  icon: typeof Truck;
  end?: boolean;
  badge?: number;
  pro?: boolean;
};

function useDispatcherNav() {
  const { alerts } = useAlerts();
  const unacked = alerts.filter((a) => !a.acked).length;
  return {
    primary: [
      { to: '/dispatch', label: 'Fleet', icon: Truck, end: true },
      { to: '/dispatch/shipments', label: 'Shipments', icon: Package },
      { to: '/dispatch/alerts', label: 'Alerts', icon: Bell, badge: unacked },
      { to: '/dispatch/analytics', label: 'Analytics', icon: Activity, pro: true },
      { to: '/dispatch/optimize', label: 'Route Optimizer', icon: Route, pro: true },
      { to: '/dispatch/compliance', label: 'Compliance', icon: ShieldCheck, pro: true },
      { to: '/dispatch/reports', label: 'Reports', icon: BarChart3 },
      { to: '/dispatch/notifications', label: 'Notifications', icon: MessageSquare },
    ] as NavItem[],
    secondary: [
      { to: '/dispatch/profile', label: 'Profile', icon: User },
      { to: '/dispatch/settings', label: 'Settings', icon: Settings },
    ] as NavItem[],
  };
}

function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { isPro } = useSubscription();
  const { open } = useUpgrade();
  const locked = item.pro && !isPro;

  if (locked) {
    return (
      <button
        onClick={() => open(item.label)}
        className="flex w-full items-center justify-between rounded-[var(--r-sm)] px-3 py-2.5 text-sm font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-secondary)]"
      >
        <span className="flex items-center gap-3">
          <item.icon className="h-[18px] w-[18px]" />
          {item.label}
        </span>
        <Lock className="h-3.5 w-3.5" />
      </button>
    );
  }
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center justify-between rounded-[var(--r-sm)] px-3 py-2.5 text-sm font-medium transition',
          isActive
            ? 'bg-[var(--accent)] text-white'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
        )
      }
    >
      <span className="flex items-center gap-3">
        <item.icon className="h-[18px] w-[18px]" />
        {item.label}
      </span>
      {item.badge ? (
        <span className="rounded-full bg-[var(--error)] px-1.5 py-0.5 text-[10px] font-bold text-white">
          {item.badge}
        </span>
      ) : null}
    </NavLink>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const nav = useDispatcherNav();
  const { isPro } = useSubscription();
  const { open } = useUpgrade();
  return (
    <div className="flex h-full flex-col">
      <div className="hidden h-16 items-center px-5 lg:flex">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Operations
        </p>
        {nav.primary.map((item) => (
          <NavRow key={item.to} item={item} onNavigate={onNavigate} />
        ))}
        <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Account
        </p>
        {nav.secondary.map((item) => (
          <NavRow key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>
      {!isPro && (
        <div className="m-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-secondary)] p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Crown className="h-3.5 w-3.5 text-[var(--accent)]" /> Unlock Pro
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            Analytics, route optimization & compliance.
          </p>
          <Button size="sm" className="mt-2 w-full" onClick={() => open('FleetAxis Pro')}>
            Upgrade
          </Button>
        </div>
      )}
    </div>
  );
}

function UserMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { addToast } = useUI();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-[var(--r-sm)] p-1 pr-2 transition hover:bg-[var(--bg-secondary)]"
      >
        <Avatar name={user.name} size={32} />
        <span className="hidden text-sm font-medium text-[var(--text-primary)] sm:block">{user.name}</span>
        <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-1.5 shadow-[var(--shadow-elevated)]">
            <div className="border-b border-[var(--border)] px-3 py-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{user.name}</p>
              <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                navigate('/dispatch/profile');
              }}
              className="flex w-full items-center gap-2 rounded-[var(--r-xs)] px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--bg-secondary)]"
            >
              <User className="h-4 w-4" /> Profile
            </button>
            <button
              onClick={() => {
                setOpen(false);
                navigate('/dispatch/settings');
              }}
              className="flex w-full items-center gap-2 rounded-[var(--r-xs)] px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--bg-secondary)]"
            >
              <Settings className="h-4 w-4" /> Settings
            </button>
            <div className="my-1 h-px bg-[var(--border)]" />
            <button
              onClick={() => {
                logout();
                addToast('info', 'Signed out');
                navigate('/');
              }}
              className="flex w-full items-center gap-2 rounded-[var(--r-xs)] px-3 py-2 text-sm text-[var(--error)] transition hover:bg-[var(--bg-secondary)]"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function DispatcherShell() {
  const { user } = useAuth();
  const [drawer, setDrawer] = useState(false);
  if (!user) return null;

  return (
    <UpgradeProvider>
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      {/* desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[var(--border)] bg-[var(--bg-surface)] lg:block">
        <SidebarContent />
      </aside>

      {/* mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-[var(--border)] bg-[var(--bg-surface)]">
            <div className="flex h-16 items-center justify-between px-4">
              <Logo />
              <button onClick={() => setDrawer(false)} className="p-2 text-[var(--text-muted)]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)]/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawer(true)}
              className="rounded-[var(--r-sm)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="lg:hidden">
              <Logo size={28} />
            </span>
            <span className="hidden text-sm font-medium text-[var(--text-muted)] lg:block">
              Dispatcher Console
            </span>
            <PlanBadge />
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <PlanSwitcher />
            </div>
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </header>
        <main className="page-enter flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
    </UpgradeProvider>
  );
}

/* ══════════════════════ Driver Shell (mobile-first) ══════════════════════ */
export function DriverShell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { logout } = useAuth();
  if (!user) return null;

  return (
    <div className="driver-density min-h-screen bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)] px-4">
        <Logo size={28} />
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[13px] font-semibold leading-tight text-[var(--text-primary)]">{user.name}</p>
            <p className="text-[11px] text-[var(--text-muted)]">Driver portal</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="rounded-[var(--r-sm)] p-2 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)]"
            aria-label="Sign out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>
      <main className="page-enter mx-auto max-w-md px-4 pb-24 pt-5">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-[var(--border)] bg-[var(--bg-surface)]/95 backdrop-blur">
        {DRIVER_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-medium transition',
                isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
