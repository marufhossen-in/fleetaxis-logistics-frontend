import { createContext, useCallback, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

import { usePersistedReducer } from '@/store/hooks';
import type { SubscriptionPlan } from '@/types/enterprise';

/* ════════════════════════════════════════════════════════════════════
   SubscriptionStore — drives Free vs Pro feature differentiation.
   Persisted to flt.subscription.
   ════════════════════════════════════════════════════════════════════ */

interface SubscriptionState {
  plan: SubscriptionPlan;
}

type SubscriptionAction = { type: 'SET_PLAN'; plan: SubscriptionPlan };

function subReducer(state: SubscriptionState, action: SubscriptionAction): SubscriptionState {
  return action.type === 'SET_PLAN' ? { plan: action.plan } : state;
}

export const PLAN_LIMITS: Record<SubscriptionPlan, { vehicles: number; seats: number; label: string }> = {
  free: { vehicles: 3, seats: 1, label: 'Free' },
  pro: { vehicles: 75, seats: 10, label: 'Professional' },
};

interface SubscriptionContextValue {
  plan: SubscriptionPlan;
  isPro: boolean;
  label: string;
  vehiclesLimit: number;
  setPlan: (plan: SubscriptionPlan) => void;
  upgrade: () => void;
  downgrade: () => void;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = usePersistedReducer<SubscriptionState, SubscriptionAction>(
    subReducer,
    'flt.subscription',
    { plan: 'free' },
  );

  const setPlan = useCallback((plan: SubscriptionPlan) => dispatch({ type: 'SET_PLAN', plan }), []);
  const upgrade = useCallback(() => dispatch({ type: 'SET_PLAN', plan: 'pro' }), []);
  const downgrade = useCallback(() => dispatch({ type: 'SET_PLAN', plan: 'free' }), []);

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      plan: state.plan,
      isPro: state.plan === 'pro',
      label: PLAN_LIMITS[state.plan].label,
      vehiclesLimit: PLAN_LIMITS[state.plan].vehicles,
      setPlan,
      upgrade,
      downgrade,
    }),
    [state.plan, setPlan, upgrade, downgrade],
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider');
  return ctx;
}
