import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  IdCard,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';

import { Badge, Button, Input, Select } from '@/components/ui';
import { ImageUploader, Logo, ThemeToggle } from '@/components/shared';
import { PlanBadge } from '@/components/plan';
import { useAuth, useUI } from '@/store/providers';
import { AUDIT_LOG, DRIVER_DOCS, SCORECARD } from '@/data/driverData';
import { formatCurrency } from '@/lib/format';
import type { ProfileForm } from '@/types';
import type { DocStatus } from '@/types/enterprise';

type ProfileTab = 'overview' | 'credentials' | 'activity';

const DOC_TONE: Record<DocStatus, 'green' | 'gold' | 'rose'> = {
  valid: 'green',
  expiring: 'gold',
  expired: 'rose',
};

function FullScreenHeader({ onBack }: { onBack: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)]/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="rounded-[var(--r-sm)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]" aria-label="Back to console">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Logo />
      </div>
      <div className="flex items-center gap-3">
        <PlanBadge />
        <ThemeToggle />
      </div>
    </header>
  );
}

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-[var(--r-sm)] bg-[var(--bg-secondary)] px-3.5 py-3">
      <span className="mt-0.5 text-[var(--accent)]">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">{label}</p>
        <p className="truncate text-sm font-medium text-[var(--text-primary)]">{value}</p>
      </div>
    </div>
  );
}

export function DispatcherProfilePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useUI();
  const [tab, setTab] = useState<ProfileTab>('overview');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    displayName: user?.name ?? 'Dispatcher',
    email: user?.email ?? '',
    phone: '(+1) 312 555 0114',
    title: 'Senior Fleet Dispatcher',
    company: user?.company ?? 'FleetAxis Logistics',
    bio: 'Coordinating regional fleet movements across the Midwest corridor with a focus on on-time performance and driver safety.',
    licenseNumber: 'CDL-A · IL-88412',
    vehicleId: 'V-101',
    avatarUrl: null,
  });

  const set = (k: keyof ProfileForm, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const completion = useMemo(() => {
    const checks = [
      !!form.displayName,
      !!form.email,
      !!form.phone,
      !!form.title,
      !!form.licenseNumber,
      !!form.bio,
      !!avatar,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form, avatar]);

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'credentials', label: 'Credentials' },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <FullScreenHeader onBack={() => navigate('/dispatch')} />

      {/* Cover + identity */}
      <div className="relative h-32 w-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-hover)] sm:h-40">
        <div className="absolute inset-0 grid-bg opacity-30" />
      </div>

      <div className="mx-auto -mt-12 max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[var(--r-xl)] border-4 border-[var(--bg-primary)] bg-[var(--bg-secondary)]">
              {avatar ? (
                <img src={avatar} alt={form.displayName} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-[var(--accent)]">
                  {form.displayName.split(' ').map((p) => p[0] ?? '').slice(0, 2).join('').toUpperCase()}
                </div>
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">{form.displayName}</h1>
              <p className="text-sm text-[var(--text-secondary)]">{form.title}</p>
              <div className="mt-1 flex items-center gap-2">
                <Badge tone="blue">{form.company}</Badge>
                <span className="flex items-center gap-1 text-xs font-medium text-[var(--warning)]">
                  <Star className="h-3 w-3 fill-[var(--warning)]" /> Top 8% dispatcher
                </span>
              </div>
            </div>
          </div>
          {/* completion */}
          <div className="flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="relative h-12 w-12">
              <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--bg-secondary)" strokeWidth="4" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--success)" strokeWidth="4" strokeLinecap="round" strokeDasharray={94.2} strokeDashoffset={94.2 * (1 - completion / 100)} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-[var(--text-primary)]">{completion}%</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Profile completeness</p>
              <p className="text-[11px] text-[var(--text-muted)]">{completion < 100 ? 'Add details to reach 100%' : 'All set — great profile'}</p>
            </div>
          </div>
        </div>

        {/* tabs */}
        <div className="mt-6 flex gap-1 border-b border-[var(--border)]">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
            >
              {t.label}
              {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[var(--accent)]" />}
            </button>
          ))}
        </div>

        <div className="py-6">
          {tab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-6">
                <section className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6">
                  <p className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Avatar</p>
                  <ImageUploader
                    currentUrl={avatar}
                    onUpload={async (file) => {
                      const url = URL.createObjectURL(file);
                      setAvatar(url);
                      return url;
                    }}
                    onRemove={() => setAvatar(null)}
                  />
                </section>
                <section className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6">
                  <p className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Identity &amp; contact</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input id="displayName" label="Display name" value={form.displayName} onChange={(e) => set('displayName', e.target.value)} />
                    <Input id="title" label="Title" value={form.title} onChange={(e) => set('title', e.target.value)} />
                    <Input id="email" type="email" label="Email" value={form.email} onChange={(e) => set('email', e.target.value)} />
                    <Input id="phone" label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                    <Input id="license" label="License number" value={form.licenseNumber} onChange={(e) => set('licenseNumber', e.target.value)} />
                    <Select id="vehicle" label="Assigned vehicle" value={form.vehicleId ?? ''} options={[{ value: '', label: 'None' }, { value: 'V-101', label: 'V-101 · FA-1041' }, { value: 'V-102', label: 'V-102 · FA-1042' }]} onChange={(e) => set('vehicleId', e.target.value)} />
                  </div>
                  <div className="mt-4">
                    <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Bio</label>
                    <textarea
                      rows={3}
                      value={form.bio}
                      onChange={(e) => set('bio', e.target.value)}
                      className="w-full rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                    />
                  </div>
                  <div className="mt-5 flex justify-end gap-3">
                    <Button variant="outline" onClick={() => navigate('/dispatch')}>Cancel</Button>
                    <Button loading={saving} onClick={async () => { setSaving(true); await new Promise((r) => setTimeout(r, 600)); setSaving(false); addToast('success', 'Profile updated.'); }}>Save profile</Button>
                  </div>
                </section>
              </div>

              <div className="space-y-4">
                <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
                  <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Snapshot</p>
                  <div className="space-y-2.5">
                    <Field icon={<Briefcase className="h-4 w-4" />} label="Role" value={form.title} />
                    <Field icon={<Mail className="h-4 w-4" />} label="Email" value={form.email} />
                    <Field icon={<Phone className="h-4 w-4" />} label="Phone" value={form.phone} />
                    <Field icon={<IdCard className="h-4 w-4" />} label="License" value={form.licenseNumber} />
                    <Field icon={<Calendar className="h-4 w-4" />} label="Member since" value="Mar 2024" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { v: SCORECARD.onTimePct + '%', l: 'On-time' },
                    { v: formatCurrency(2148), l: 'This wk' },
                    { v: SCORECARD.rank, l: 'Rank' },
                  ].map((s) => (
                    <div key={s.l} className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-center">
                      <p className="text-lg font-bold text-[var(--accent)]">{s.v}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{s.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'credentials' && (
            <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Award className="h-4 w-4 text-[var(--accent)]" /> Licenses &amp; certifications
              </p>
              <p className="mb-4 text-xs text-[var(--text-muted)]">Compliance documents on file. Expiring items are flagged.</p>
              <div className="space-y-2.5">
                {DRIVER_DOCS.map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-[var(--r-md)] border border-[var(--border)] p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                        <IdCard className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{d.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{d.type}{d.expiresAt ? ` · expires ${d.expiresAt}` : ''}</p>
                      </div>
                    </div>
                    <Badge tone={DOC_TONE[d.status]}>{d.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'activity' && (
            <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Activity className="h-4 w-4 text-[var(--accent)]" /> Recent activity
              </p>
              <ol className="relative space-y-4 border-l border-[var(--border)] pl-5">
                {AUDIT_LOG.slice(0, 5).map((a) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--accent)]" />
                    <p className="text-sm font-medium text-[var(--text-primary)]">{a.action}</p>
                    <p className="text-xs text-[var(--text-muted)]">{a.actor} · {new Date(a.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function NotificationsPage() {
  return (
    <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-8 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_16%,transparent)]">
        <CheckCircle2 className="h-6 w-6 text-[var(--success)]" />
      </span>
      <h1 className="mt-4 text-xl font-bold text-[var(--text-primary)]">You're all caught up</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">No new notifications. Live alerts appear in the Alerts center.</p>
      <div className="mt-3 flex items-center justify-center gap-1 text-xs text-[var(--text-muted)]">
        <MapPin className="h-3.5 w-3.5" /> Notifications route to the Alerts tab in real time.
      </div>
    </div>
  );
}
