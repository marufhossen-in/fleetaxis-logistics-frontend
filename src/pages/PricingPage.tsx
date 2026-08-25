import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui';
import { PageHeader, Reveal } from '@/components/shared';
import { useAuth } from '@/store/providers';
import { formatCurrency } from '@/lib/format';
import type { BillingCycle, Plan, PlanId } from '@/types';

const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 49,
    annualPrice: 470,
    highlighted: false,
    cta: 'Start with Starter',
    features: ['Up to 10 vehicles', 'Live fleet map', 'Shipment board', 'Email alerts', '7-day reports'],
  },
  {
    id: 'pro',
    name: 'Professional',
    monthlyPrice: 149,
    annualPrice: 1430,
    highlighted: true,
    cta: 'Choose Professional',
    features: [
      'Up to 75 vehicles',
      'Everything in Starter',
      'Geofence automation',
      'Driver mobile portal',
      '30-day reports & exports',
      'Priority support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: 0,
    annualPrice: 0,
    highlighted: false,
    cta: 'Talk to sales',
    features: [
      'Unlimited vehicles',
      'Everything in Professional',
      'SSO & audit logs',
      'Custom integrations',
      'Dedicated success manager',
      '99.9% uptime SLA',
    ],
  },
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [hoveredPlan, setHoveredPlan] = useState<PlanId | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);

  const focusPlan: PlanId | null = hoveredPlan ?? selectedPlan;

  const handleCta = (plan: Plan) => {
    if (user) {
      navigate('/payment', { state: { plan, billingCycle } });
    } else {
      navigate('/auth/signup', { state: { plan, billingCycle } });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="Simple, scalable pricing"
        subtitle="Start free. Upgrade as your fleet grows. Cancel anytime."
      />

      {/* billing toggle */}
      <div className="mb-10 flex items-center justify-center gap-3">
        <span className={billingCycle === 'monthly' ? 'text-sm font-semibold text-[var(--text-primary)]' : 'text-sm text-[var(--text-muted)]'}>
          Monthly
        </span>
        <button
          role="switch"
          aria-checked={billingCycle === 'annual'}
          onClick={() => setBillingCycle((b) => (b === 'monthly' ? 'annual' : 'monthly'))}
          className={`relative h-7 w-12 rounded-full transition-colors ${billingCycle === 'annual' ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'}`}
        >
          <span className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${billingCycle === 'annual' ? 'translate-x-5' : ''}`} />
        </button>
        <span className={billingCycle === 'annual' ? 'text-sm font-semibold text-[var(--text-primary)]' : 'text-sm text-[var(--text-muted)]'}>
          Annual
        </span>
        <span className="rounded-full bg-[color-mix(in_srgb,var(--success)_16%,transparent)] px-2 py-0.5 text-xs font-semibold text-[var(--success)]">
          Save 20%
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isActive = focusPlan === plan.id;
          const isSel = selectedPlan === plan.id;
          const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
          return (
            <Reveal key={plan.id} delay={plan.id === 'pro' ? 0.1 : 0}>
              <div
                onMouseEnter={() => setHoveredPlan(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
                onClick={() => setSelectedPlan(plan.id)}
                className={`relative flex h-full cursor-pointer flex-col rounded-[var(--r-xl)] border bg-[var(--bg-surface)] p-6 transition-all duration-200 ${
                  isActive
                    ? 'border-[var(--accent)] shadow-[var(--shadow-elevated)] -translate-y-1'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-white">
                    <Sparkles className="h-3 w-3" /> Most popular
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{plan.name}</h3>
                  {isSel && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  {price === 0 ? (
                    <span className="text-4xl font-bold text-[var(--text-primary)]">Custom</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-[var(--text-primary)]">{formatCurrency(price)}</span>
                      <span className="text-sm text-[var(--text-muted)]">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                    </>
                  )}
                </div>
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.highlighted ? 'primary' : 'outline'}
                  className="mt-6 w-full"
                  disabled={selectedPlan === null}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan(plan.id);
                    handleCta(plan);
                  }}
                >
                  {plan.cta} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          );
        })}
      </div>

      <p className="mt-8 text-center text-sm text-[var(--text-muted)]">
        {selectedPlan === null
          ? 'Select a plan to continue — you can change it anytime.'
          : `Selected: ${PLANS.find((p) => p.id === selectedPlan)?.name}. Ready when you are.`}{' '}
        <Link to="/auth/signup" className="font-semibold text-[var(--accent)]">
          Sign up →
        </Link>
      </p>
    </div>
  );
}
