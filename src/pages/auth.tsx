import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Truck, User } from 'lucide-react';

import { Button, Input } from '@/components/ui';
import { Logo, ThemeToggle } from '@/components/shared';
import { useAuth, useUI } from '@/store/providers';
import type { Plan, UserRole } from '@/types';

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)]">
      <div className="flex items-center justify-between p-4">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-surface)] p-7 shadow-[var(--shadow-elevated)] sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">{title}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-5 text-center text-sm text-[var(--text-muted)]">{footer}</p>
        </div>
      </div>
    </div>
  );
}

function RoleSelect({ value, onChange }: { value: UserRole; onChange: (r: UserRole) => void }) {
  const options: { value: UserRole; label: string; icon: typeof Truck; desc: string }[] = [
    { value: 'dispatcher', label: 'Dispatcher', icon: Truck, desc: 'Fleet console & reports' },
    { value: 'driver', label: 'Driver', icon: User, desc: 'Mobile stop portal' },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-[var(--r-md)] border p-3 text-left transition ${
            value === o.value ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]'
          }`}
        >
          <o.icon className={`h-5 w-5 ${value === o.value ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
          <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{o.label}</p>
          <p className="text-[11px] text-[var(--text-muted)]">{o.desc}</p>
        </button>
      ))}
    </div>
  );
}

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Min 8 characters'),
});

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const { login } = useAuth();
  const { addToast } = useUI();
  const [role, setRole] = useState<UserRole>('dispatcher');
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string; password: string }>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: { email: string; password: string }) => {
    setServerError(null);
    try {
      const user = await login(data.email, role);
      addToast('success', `Welcome back, ${user.name}.`);
      navigate(next ?? (role === 'driver' ? '/driver' : '/dispatch'));
    } catch {
      setServerError('Unable to sign in. Please try again.');
    }
  };

  return (
    <AuthShell
      title="Sign in to FleetAxis"
      subtitle="Access your dispatcher console or driver portal."
      footer={
        <>
          No account?{' '}
          <Link to="/auth/signup" className="font-semibold text-[var(--accent)]">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-[var(--text-secondary)]">I am a…</p>
          <RoleSelect value={role} onChange={setRole} />
        </div>
        <Input id="email" type="email" label="Email" error={errors.email?.message ?? null} {...register('email')} placeholder="you@company.com" />
        <Input id="password" type="password" label="Password" error={errors.password?.message ?? null} {...register('password')} placeholder="••••••••" />
        {serverError && <p className="rounded-[var(--r-xs)] bg-[color-mix(in_srgb,var(--error)_12%,transparent)] px-3 py-2 text-sm text-[var(--error)]">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}

const signupSchema = z.object({
  name: z.string().min(2, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Min 8 characters'),
});

export function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();
  const { addToast } = useUI();
  const [role, setRole] = useState<UserRole>('dispatcher');
  const navState = (location.state ?? null) as { plan?: Plan } | null;
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ name: string; email: string; password: string }>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: { name: string; email: string; password: string }) => {
    setServerError(null);
    try {
      const user = await signup(data.name, data.email, role);
      addToast('success', `Account created. Welcome, ${user.name}.`);
      if (role === 'driver') navigate('/driver');
      else if (navState?.plan) navigate('/payment', { state: { plan: navState.plan, billingCycle: 'monthly' } });
      else navigate('/dispatch');
    } catch {
      setServerError('Unable to create account. Please try again.');
    }
  };

  return (
    <AuthShell
      title="Join the FleetAxis pilot"
      subtitle="Be among the first fleets on the platform — free during the pilot program."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/auth/login" className="font-semibold text-[var(--accent)]">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-[var(--text-secondary)]">I am a…</p>
          <RoleSelect value={role} onChange={setRole} />
        </div>
        <Input id="name" label="Full name" error={errors.name?.message ?? null} {...register('name')} />
        <Input id="email" type="email" label="Work email" error={errors.email?.message ?? null} {...register('email')} placeholder="you@company.com" />
        <Input id="password" type="password" label="Password" error={errors.password?.message ?? null} hint="Minimum 8 characters" {...register('password')} />
        {serverError && <p className="rounded-[var(--r-xs)] bg-[color-mix(in_srgb,var(--error)_12%,transparent)] px-3 py-2 text-sm text-[var(--error)]">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
