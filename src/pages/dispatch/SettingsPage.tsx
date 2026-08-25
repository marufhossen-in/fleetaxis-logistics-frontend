import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CreditCard,
  Crown,
  Globe,
  KeyRound,
  Lock,
  MonitorSmartphone,
  Moon,
  Palette,
  Plug,
  Shield,
  Sun,
  Trash2,
  Users,
  Workflow,
  ScrollText,
} from 'lucide-react';

import { Breadcrumb, Button, ConfirmDialog, Input, Select, Toggle } from '@/components/ui';
import { PageHeader } from '@/components/shared';
import { useSubscription } from '@/store/SubscriptionStore';
import { useUpgrade } from '@/components/plan';
import { useUI } from '@/store/providers';
import { useLocalStorage } from '@/store/hooks';
import { API_KEYS, AUDIT_LOG, AUTOMATION_RULES, TEAM_MEMBERS } from '@/data/driverData';
import type { ApiKey, AutomationRule, TeamMember } from '@/types/enterprise';
import type { NotificationSettings, SecuritySettings } from '@/types';

type Section =
  | 'account'
  | 'notifications'
  | 'security'
  | 'privacy'
  | 'appearance'
  | 'integrations'
  | 'team'
  | 'api'
  | 'automation'
  | 'audit'
  | 'billing'
  | 'danger';

const NAV: { id: Section; label: string; icon: typeof Bell }[] = [
  { id: 'account', label: 'Account', icon: Globe },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'privacy', label: 'Privacy', icon: Lock },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'team', label: 'Team & Roles', icon: Users },
  { id: 'api', label: 'API Keys', icon: KeyRound },
  { id: 'automation', label: 'Automation', icon: Workflow },
  { id: 'audit', label: 'Audit Log', icon: ScrollText },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'danger', label: 'Danger Zone', icon: Trash2 },
];

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
      {desc && <p className="mt-1 text-sm text-[var(--text-secondary)]">{desc}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] py-3.5 last:border-0">
      <div>
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        {desc && <p className="text-xs text-[var(--text-muted)]">{desc}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, setTheme, addToast } = useUI();
  const { isPro, label: planLabel } = useSubscription();
  const { open: openUpgrade } = useUpgrade();
  const [section, setSection] = useState<Section>('account');

  const [notif, setNotif] = useLocalStorage<NotificationSettings>('flt.notif', {
    emailNewAlert: true, emailDelayThreshold: true, emailDailyReport: false,
    smsNewAlert: false, smsDelayThreshold: true, pushNotifications: true, weeklyReport: true, geofenceAlerts: true,
  });
  const [security, setSecurity] = useLocalStorage<SecuritySettings>('flt.security', {
    twoFactorEnabled: false, sessionTimeout: '1h', loginAlerts: true, deviceManagement: true,
  });

  const [team, setTeam] = useState<TeamMember[]>(TEAM_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState('');
  const [keys, setKeys] = useState<ApiKey[]>(API_KEYS);
  const [rules, setRules] = useState<AutomationRule[]>(AUTOMATION_RULES);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState('');

  const toggleNotif = (k: keyof NotificationSettings) => setNotif((p) => ({ ...p, [k]: !p[k] }));
  const save = (msg: string) => addToast('success', msg);

  const inviteMember = () => {
    if (!inviteEmail.includes('@')) return;
    setTeam((p) => [{ id: `U${Date.now()}`, name: inviteEmail.split('@')[0] ?? inviteEmail, email: inviteEmail, role: 'Dispatcher', status: 'invited', lastActive: '—' }, ...p]);
    setInviteEmail('');
    addToast('success', 'Invitation sent.');
  };

  const generateKey = () => {
    const prefix = `fa_prod_${Math.random().toString(36).slice(2, 6)}`;
    setKeys((p) => [
      { id: `K${Date.now()}`, name: 'New API key', prefix, created: new Date().toISOString().slice(0, 10), lastUsed: null, scopes: ['vehicles:read'] },
      ...p,
    ]);
    addToast('success', 'API key generated. Copy it now — it will not be shown again.');
  };

  const toggleRule = (id: string) => setRules((p) => p.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dispatch', to: '/dispatch' }, { label: 'Settings' }]} />
      <PageHeader title="Settings" subtitle={`Enterprise configuration · ${planLabel} plan`} />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-2 lg:max-h-[70vh] lg:flex-col lg:overflow-y-auto">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setSection(n.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-[var(--r-sm)] px-3 py-2.5 text-sm font-medium transition ${section === n.id ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}`}
            >
              <n.icon className="h-[18px] w-[18px]" />
              {n.label}
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          {section === 'account' && (
            <Card title="Account preferences" desc="Localization and display defaults.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select id="lang" label="Language" options={[{value:'en',label:'English'},{value:'es',label:'Spanish'},{value:'fr',label:'French'},{value:'pt',label:'Portuguese'}]} defaultValue="en" />
                <Select id="tz" label="Timezone" options={[{value:'America/Chicago',label:'America/Chicago'},{value:'America/New_York',label:'America/New_York'},{value:'America/Los_Angeles',label:'America/Los_Angeles'},{value:'Europe/London',label:'Europe/London'}]} defaultValue="America/Chicago" />
                <Select id="df" label="Date format" options={[{value:'MM/DD/YYYY',label:'MM/DD/YYYY'},{value:'DD/MM/YYYY',label:'DD/MM/YYYY'},{value:'YYYY-MM-DD',label:'YYYY-MM-DD'}]} defaultValue="MM/DD/YYYY" />
                <Select id="cur" label="Currency" options={[{value:'USD',label:'USD'},{value:'EUR',label:'EUR'},{value:'GBP',label:'GBP'},{value:'CAD',label:'CAD'}]} defaultValue="USD" />
              </div>
              <Button className="mt-5" onClick={() => save('Account settings saved.')}>Save account settings</Button>
            </Card>
          )}

          {section === 'notifications' && (
            <Card title="Notifications" desc="Choose how and when you are alerted.">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Email</p>
              <ToggleRow label="New alert" desc="When a new operational alert fires" checked={notif.emailNewAlert} onChange={() => toggleNotif('emailNewAlert')} />
              <ToggleRow label="Delay threshold" desc="When a shipment exceeds delay minutes" checked={notif.emailDelayThreshold} onChange={() => toggleNotif('emailDelayThreshold')} />
              <ToggleRow label="Daily report" checked={notif.emailDailyReport} onChange={() => toggleNotif('emailDailyReport')} />
              <p className="mb-1 mt-4 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">SMS &amp; push</p>
              <ToggleRow label="SMS new alert" checked={notif.smsNewAlert} onChange={() => toggleNotif('smsNewAlert')} />
              <ToggleRow label="SMS delay threshold" checked={notif.smsDelayThreshold} onChange={() => toggleNotif('smsDelayThreshold')} />
              <ToggleRow label="Push notifications" checked={notif.pushNotifications} onChange={() => toggleNotif('pushNotifications')} />
              <ToggleRow label="Geofence breach alerts" checked={notif.geofenceAlerts} onChange={() => toggleNotif('geofenceAlerts')} />
              <ToggleRow label="Weekly report" checked={notif.weeklyReport} onChange={() => toggleNotif('weeklyReport')} />
            </Card>
          )}

          {section === 'security' && (
            <Card title="Security" desc="Authentication and session controls.">
              <div className="flex items-center justify-between border-b border-[var(--border)] py-3.5">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">Two-factor authentication</p>
                  <p className="text-xs text-[var(--text-muted)]">{security.twoFactorEnabled ? 'Enabled via authenticator app' : 'Not enabled — recommended'}</p>
                </div>
                <Toggle checked={security.twoFactorEnabled} onChange={(v) => setSecurity((p) => ({ ...p, twoFactorEnabled: v }))} />
              </div>
              <div className="mt-4">
                <Select id="session" label="Session timeout" options={[{value:'15m',label:'15 minutes'},{value:'30m',label:'30 minutes'},{value:'1h',label:'1 hour'},{value:'4h',label:'4 hours'},{value:'8h',label:'8 hours'}]} value={security.sessionTimeout} onChange={(e) => setSecurity((p) => ({ ...p, sessionTimeout: e.target.value as SecuritySettings['sessionTimeout'] }))} />
              </div>
              <ToggleRow label="Login alert emails" checked={security.loginAlerts} onChange={(v) => setSecurity((p) => ({ ...p, loginAlerts: v }))} />
              <ToggleRow label="Device management" checked={security.deviceManagement} onChange={(v) => setSecurity((p) => ({ ...p, deviceManagement: v }))} />
              <div className="mt-4 overflow-hidden rounded-[var(--r-sm)] border border-[var(--border)]">
                {[{ d: 'MacBook Pro · Chrome', l: 'Chicago, IL', a: '2 min ago' }, { d: 'iPhone 15 · Safari', l: 'Cicero, IL', a: '1 hr ago' }].map((r) => (
                  <div key={r.d} className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2.5 text-sm last:border-0">
                    <span className="text-[var(--text-primary)]">{r.d}</span>
                    <span className="text-xs text-[var(--text-muted)]">{r.l} · {r.a}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === 'privacy' && (
            <Card title="Privacy" desc="Control profile visibility and data.">
              <Select id="vis" label="Profile visibility" options={[{value:'public',label:'Public'},{value:'dispatchers-only',label:'Dispatchers only'},{value:'private',label:'Private'}]} defaultValue="dispatchers-only" />
              <div className="mt-3">
                <Select id="retention" label="Data retention" options={[{value:'30',label:'30 days'},{value:'90',label:'90 days'},{value:'180',label:'180 days'},{value:'365',label:'365 days'},{value:'forever',label:'Forever'}]} defaultValue="180" />
              </div>
              <Button variant="outline" className="mt-4" onClick={() => save('Data export started — you will receive an email.')}>Download my data</Button>
            </Card>
          )}

          {section === 'appearance' && (
            <Card title="Appearance" desc="Theme, density, and map style.">
              <p className="mb-2 text-sm font-medium text-[var(--text-secondary)]">Theme</p>
              <div className="grid grid-cols-3 gap-3">
                {([['light', Sun, 'Light'], ['system', MonitorSmartphone, 'System'], ['dark', Moon, 'Dark']] as const).map(([val, Icon, lbl]) => (
                  <button key={val} onClick={() => setTheme(val)} className={`flex flex-col items-center gap-2 rounded-[var(--r-md)] border p-4 transition ${theme === val ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]'}`}>
                    <Icon className={`h-5 w-5 ${theme === val ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
                    <span className="text-xs font-medium text-[var(--text-primary)]">{lbl}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Select id="fs" label="Font size" options={[{value:'sm',label:'Small'},{value:'md',label:'Medium'},{value:'lg',label:'Large'}]} defaultValue="md" />
                <Select id="ms" label="Map style" options={[{value:'road',label:'Road'},{value:'satellite',label:'Satellite'},{value:'hybrid',label:'Hybrid'}]} defaultValue="road" />
              </div>
            </Card>
          )}

          {section === 'integrations' && (
            <Card title="Integrations" desc="Connect telemetry and third-party tools.">
              <Select id="gps" label="GPS provider" options={[{value:'none',label:'None'},{value:'samsara',label:'Samsara'},{value:'geotab',label:'Geotab'},{value:'custom',label:'Custom'}]} defaultValue="none" />
              <Select id="cal" label="Calendar sync" options={[{value:'none',label:'None'},{value:'google',label:'Google'},{value:'outlook',label:'Outlook'}]} defaultValue="none" />
              <div className="mt-4">
                <Input id="webhook" label="Zapier webhook URL" placeholder="https://hooks.zapier.com/..." />
                <Button variant="outline" className="mt-3" onClick={() => save('Webhook test sent.')}>Test webhook</Button>
              </div>
            </Card>
          )}

          {section === 'team' && (
            <Card title="Team & Roles" desc="Manage who has access and what they can do.">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input id="invite" placeholder="teammate@company.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                <Button onClick={inviteMember}>Send invite</Button>
              </div>
              <div className="mt-4 overflow-hidden rounded-[var(--r-sm)] border border-[var(--border)]">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]"><th className="p-3 font-medium">Member</th><th className="p-3 font-medium">Role</th><th className="p-3 font-medium">Status</th><th className="p-3 font-medium">Last active</th></tr></thead>
                  <tbody>
                    {team.map((m) => (
                      <tr key={m.id} className="border-b border-[var(--border)] last:border-0">
                        <td className="p-3"><p className="font-medium text-[var(--text-primary)]">{m.name}</p><p className="text-xs text-[var(--text-muted)]">{m.email}</p></td>
                        <td className="p-3 text-[var(--text-secondary)]">{m.role}</td>
                        <td className="p-3"><span className={`text-xs font-semibold ${m.status === 'active' ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}`}>{m.status}</span></td>
                        <td className="p-3 text-xs text-[var(--text-muted)]">{m.lastActive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {section === 'api' && (
            <Card title="API Keys" desc="Programmatic access to FleetAxis data.">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--text-secondary)]">{isPro ? `${keys.length} active keys` : 'Pro plan required for API access'}</p>
                <Button size="sm" variant={isPro ? 'primary' : 'outline'} disabled={!isPro} onClick={isPro ? generateKey : () => openUpgrade('API access')}>
                  <KeyRound className="h-4 w-4" /> Generate key
                </Button>
              </div>
              <div className="mt-4 space-y-2.5">
                {keys.map((k) => (
                  <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--r-md)] border border-[var(--border)] p-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{k.name}</p>
                      <p className="font-mono text-xs text-[var(--text-muted)]">{k.prefix}•••••••• · created {k.created}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {k.scopes.map((s) => <span key={s} className="rounded-full bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">{s}</span>)}
                      <span className="text-[11px] text-[var(--text-muted)]">{k.lastUsed ? 'used recently' : 'never used'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === 'automation' && (
            <Card title="Automation rules" desc="Trigger-driven workflows that run automatically.">
              <div className="space-y-2.5">
                {rules.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 rounded-[var(--r-md)] border border-[var(--border)] p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{r.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{r.trigger} → {r.action}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{r.runs} runs</p>
                    </div>
                    <Toggle checked={r.enabled} onChange={() => toggleRule(r.id)} />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === 'audit' && (
            <Card title="Audit log" desc="Immutable record of account activity.">
              <div className="overflow-hidden rounded-[var(--r-sm)] border border-[var(--border)]">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]"><th className="p-3 font-medium">Time</th><th className="p-3 font-medium">Actor</th><th className="p-3 font-medium">Action</th><th className="p-3 font-medium">IP</th></tr></thead>
                  <tbody>
                    {AUDIT_LOG.map((a) => (
                      <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                        <td className="p-3 text-xs text-[var(--text-muted)]">{new Date(a.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                        <td className="p-3 font-mono text-xs text-[var(--text-secondary)]">{a.actor}</td>
                        <td className="p-3 text-[var(--text-primary)]">{a.action}</td>
                        <td className="p-3 text-xs text-[var(--text-muted)]">{a.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {section === 'billing' && (
            <Card title="Billing" desc="Plan, payment method, and invoices.">
              <div className="flex items-center justify-between rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{isPro ? 'Professional · Monthly' : 'Free plan'}</p>
                  <p className="text-xs text-[var(--text-muted)]">{isPro ? 'Next billing: Sep 22, 2026 · Card ending 4242' : 'Upgrade for enterprise features'}</p>
                </div>
                <span className="text-lg font-bold text-[var(--text-primary)]">{isPro ? '$149' : '$0'}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {!isPro && <Button onClick={() => openUpgrade('FleetAxis Pro')}><Crown className="h-4 w-4" /> Upgrade to Pro</Button>}
                <Button variant="outline" onClick={() => navigate('/pricing')}>Compare plans</Button>
              </div>
            </Card>
          )}

          {section === 'danger' && (
            <Card title="Danger Zone" desc="Irreversible account actions.">
              <div className="rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--error)_6%,transparent)] p-4">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Delete account</p>
                <p className="text-xs text-[var(--text-muted)]">Permanently remove your account and all data. This cannot be undone.</p>
                <div className="mt-4 max-w-xs">
                  <Input id="confirm-delete" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="Type DELETE to confirm" />
                </div>
                <Button variant="danger" className="mt-3" disabled={deleteText !== 'DELETE'} onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" /> Delete account
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete account"
        description="This action is irreversible. All fleet data, reports, and history will be removed."
        confirmLabel="Delete forever"
        destructive
        onConfirm={() => {
          setDeleteOpen(false);
          addToast('error', 'Account deletion requested (demo).');
        }}
        onCancel={() => { setDeleteOpen(false); setDeleteText(''); }}
      />
    </div>
  );
}
