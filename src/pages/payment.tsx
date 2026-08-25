import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import gsap from 'gsap';

import { Button, Input } from '@/components/ui';
import { Logo, ThemeToggle } from '@/components/shared';
import { useAuth, useUI } from '@/store/providers';
import { useSubscription } from '@/store/SubscriptionStore';
import { formatCurrency } from '@/lib/format';
import type { BillingCycle, Plan, PaymentSuccessData } from '@/types';

const PLANS: Record<string, Plan> = {
  starter: { id: 'starter', name: 'Starter', monthlyPrice: 49, annualPrice: 470, highlighted: false, cta: '', features: [] },
  pro: { id: 'pro', name: 'Professional', monthlyPrice: 149, annualPrice: 1430, highlighted: true, cta: '', features: [] },
  enterprise: { id: 'enterprise', name: 'Enterprise', monthlyPrice: 0, annualPrice: 0, highlighted: false, cta: '', features: [] },
};

const schema = z.object({
  cardName: z.string().min(2, 'Name on card required'),
  cardNumber: z.string().min(15, 'Enter a valid card number'),
  expiry: z.string().regex(/^\d{2}\/\d{2}$/, 'MM/YY'),
  cvv: z.string().min(3, '3–4 digits').max(4),
  billingAddress: z.string().min(3, 'Address required'),
  city: z.string().min(2, 'City required'),
  state: z.string().min(2, 'State required'),
  zip: z.string().min(3, 'ZIP required'),
});

interface LocationState {
  plan?: Plan;
  billingCycle?: BillingCycle;
}

export function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const state = (location.state ?? {}) as LocationState;
  const plan: Plan = state.plan ?? PLANS.pro!;
  const billingCycle: BillingCycle = state.billingCycle ?? 'monthly';
  const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
  const tax = Math.round(price * 0.08);
  const total = price + tax;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async () => {
    // UI-only — no payment processing. Simulate confirmation.
    await new Promise((r) => setTimeout(r, 1100));
    const data: PaymentSuccessData = {
      orderId: `FA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      plan,
      billingCycle,
      totalCharged: total,
      confirmedAt: new Date().toISOString(),
      email: user?.email ?? 'operator@fleetaxis.io',
    };
    navigate('/payment/success', { state: data });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="flex items-center justify-between p-4">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Complete your subscription</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              This is a demo form — no real payment is processed.
            </p>
          </div>
          <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Lock className="h-4 w-4 text-[var(--accent)]" /> Payment details
            </div>
            <div className="space-y-4">
              <Input id="cardName" label="Name on card" error={errors.cardName?.message ?? null} {...register('cardName')} />
              <Input id="cardNumber" label="Card number" error={errors.cardNumber?.message ?? null} {...register('cardNumber')} placeholder="4242 4242 4242 4242" />
              <div className="grid grid-cols-2 gap-4">
                <Input id="expiry" label="Expiry" error={errors.expiry?.message ?? null} {...register('expiry')} placeholder="MM/YY" />
                <Input id="cvv" label="CVV" error={errors.cvv?.message ?? null} {...register('cvv')} placeholder="123" />
              </div>
            </div>
          </div>
          <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <p className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Billing address</p>
            <div className="space-y-4">
              <Input id="billingAddress" label="Street address" error={errors.billingAddress?.message ?? null} {...register('billingAddress')} />
              <div className="grid grid-cols-2 gap-4">
                <Input id="city" label="City" error={errors.city?.message ?? null} {...register('city')} />
                <Input id="state" label="State" error={errors.state?.message ?? null} {...register('state')} />
              </div>
              <Input id="zip" label="ZIP / Postal code" error={errors.zip?.message ?? null} {...register('zip')} />
            </div>
          </div>
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
            Pay {formatCurrency(total)} <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Order summary</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">{plan.name} ({billingCycle})</span>
                <span className="font-medium text-[var(--text-primary)]">{price === 0 ? 'Custom' : formatCurrency(price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Estimated tax</span>
                <span className="font-medium text-[var(--text-primary)]">{formatCurrency(tax)}</span>
              </div>
              <div className="my-2 h-px bg-[var(--border)]" />
              <div className="flex justify-between text-base font-bold">
                <span className="text-[var(--text-primary)]">Total</span>
                <span className="text-[var(--text-primary)]">{formatCurrency(total)}</span>
              </div>
            </div>
            <p className="mt-4 rounded-[var(--r-xs)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-muted)]">
              Billed {billingCycle === 'monthly' ? 'monthly' : 'annually'}. Cancel anytime from settings.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state as PaymentSuccessData | null;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduce) return;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.fa-check-path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 })
        .fromTo('.fa-s-head', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.1')
        .fromTo('.fa-s-card', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.2')
        .fromTo('.fa-s-cta', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2');
    }, root);
    return () => ctx.revert();
  }, []);

  const { upgrade } = useSubscription();
  const { addToast } = useUI();
  useEffect(() => {
    if (data) {
      upgrade();
      addToast('success', 'Pro plan activated — all features unlocked.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-[var(--text-secondary)]">No recent order found.</p>
        <Link to="/pricing">
          <Button>View pricing</Button>
        </Link>
      </div>
    );
  }

  return (
    <div ref={root} className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="fa-s-head flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_16%,transparent)]">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path
                className="fa-check-path"
                d="M5 13l4 4L19 7"
                stroke="var(--success)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
              />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">Payment confirmed</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            A receipt was sent to {data.email}.
          </p>
        </div>

        <div className="fa-s-card mt-6 rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--text-muted)]">Order</span>
            <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">{data.orderId}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-[var(--text-muted)]">Plan</span>
            <span className="text-sm font-medium text-[var(--text-primary)]">{data.plan.name} ({data.billingCycle})</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
            <span className="text-sm font-semibold text-[var(--text-primary)]">Total charged</span>
            <span className="text-lg font-bold text-[var(--text-primary)]">{formatCurrency(data.totalCharged)}</span>
          </div>
        </div>

        <div className="fa-s-cta mt-6 flex flex-col gap-3">
          <Button size="lg" className="w-full" onClick={() => navigate('/dispatch')}>
            Go to console <ArrowRight className="h-4 w-4" />
          </Button>
          <Link to="/" className="text-center text-sm font-semibold text-[var(--accent)]">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
