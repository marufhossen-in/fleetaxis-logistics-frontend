import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Lock, Sparkles, Zap } from 'lucide-react';

import { cn } from '@/utils/cn';
import { Button, Modal } from '@/components/ui';
import { useSubscription } from '@/store/SubscriptionStore';
import { useUI } from '@/store/providers';

/* ── PlanBadge ──────────────────────────────────────────────────── */
export function PlanBadge({ className }: { className?: string }) {
  const { isPro } = useSubscription();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        isPro
          ? 'bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)]'
          : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]',
        className,
      )}
    >
      {isPro ? <Crown className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
      {isPro ? 'Pro' : 'Free'}
    </span>
  );
}

/* ── PlanSwitcher (demo toggle in topbar) ───────────────────────── */
export function PlanSwitcher() {
  const { plan, setPlan } = useSubscription();
  return (
    <div className="relative inline-flex h-9 items-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] p-1">
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-1 bottom-1 w-[72px] rounded-full transition-transform duration-200',
          plan === 'pro' ? 'translate-x-[72px] bg-[var(--accent)]' : 'bg-[var(--border-strong)]',
        )}
      />
      {(['free', 'pro'] as const).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => setPlan(p)}
          className={cn(
            'relative z-10 flex h-7 w-[72px] items-center justify-center gap-1 text-[12px] font-semibold capitalize transition-colors',
            plan === p ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
          )}
        >
          {p === 'pro' && <Crown className="h-3 w-3" />}
          {p}
        </button>
      ))}
    </div>
  );
}

/* ── Upgrade modal + provider ───────────────────────────────────── */
const PRO_BENEFITS = [
  'Advanced analytics & predictive ETAs',
  'AI route optimization with km savings',
  'Hours-of-Service / ELD compliance',
  'Fuel, cost & utilization analytics',
  'Custom report exports (CSV / PDF)',
  'Automation rules & API access',
  'Team roles, audit log & SSO',
];

interface UpgradeCtxValue {
  open: (feature?: string) => void;
}
const UpgradeCtx = createContext<UpgradeCtxValue | null>(null);

export function UpgradeProvider({ children }: { children: ReactNode }) {
  const { upgrade } = useSubscription();
  const { addToast } = useUI();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [feature, setFeature] = useState<string | undefined>(undefined);

  const value: UpgradeCtxValue = {
    open: (f?: string) => {
      setFeature(f);
      setOpen(true);
    },
  };

  return (
    <UpgradeCtx.Provider value={value}>
      {children}
      <Modal open={open} title="Upgrade to FleetAxis Pro" onClose={() => setOpen(false)}>
        <div className="rounded-[var(--r-md)] bg-[var(--accent-soft)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
            {feature ? `Unlock ${feature}` : 'Unlock the full command center'}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            You're on the Free plan. Upgrade to Professional to activate enterprise capabilities.
          </p>
        </div>
        <ul className="mt-4 space-y-2.5">
          {PRO_BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_18%,transparent)]">
                <Check className="h-3 w-3 text-[var(--success)]" />
              </span>
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-baseline gap-1">
          <span className="text-3xl font-bold text-[var(--text-primary)]">$149</span>
          <span className="text-sm text-[var(--text-muted)]">/month</span>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <Button
            onClick={() => {
              upgrade();
              setOpen(false);
              addToast('success', 'Welcome to FleetAxis Pro — all features unlocked.');
            }}
          >
            <Zap className="h-4 w-4" /> Upgrade now
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/pricing')}>
            Compare plans →
          </Button>
        </div>
      </Modal>
    </UpgradeCtx.Provider>
  );
}

export function useUpgrade(): UpgradeCtxValue {
  const ctx = useContext(UpgradeCtx);
  return ctx ?? { open: () => undefined };
}

/* ── ProGate — renders children on Pro, upgrade wall on Free ────── */
export function ProGate({
  feature,
  children,
  icon,
  compact = false,
}: {
  feature: string;
  children: ReactNode;
  icon?: ReactNode;
  compact?: boolean;
}) {
  const { isPro } = useSubscription();
  const { open } = useUpgrade();

  if (isPro) return <>{children}</>;

  if (compact) {
    return (
      <div className="relative overflow-hidden rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.04]">{children}</div>
        <div className="relative flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <Lock className="h-5 w-5" />
          </span>
          <p className="mt-3 text-base font-bold text-[var(--text-primary)]">{feature} is a Pro feature</p>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
            Upgrade to Professional to unlock {feature.toLowerCase()}.
          </p>
          <Button className="mt-4" onClick={() => open(feature)}>
            <Crown className="h-4 w-4" /> Upgrade to Pro
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
        {icon ?? <Crown className="h-7 w-7" />}
      </span>
      <h2 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">{feature}</h2>
      <p className="mt-2 max-w-md text-[var(--text-secondary)]">
        This enterprise capability is available on the Professional plan. Upgrade to activate {feature.toLowerCase()}.
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={() => open(feature)}>
          <Crown className="h-4 w-4" /> Upgrade to Pro
        </Button>
      </div>
    </div>
  );
}
