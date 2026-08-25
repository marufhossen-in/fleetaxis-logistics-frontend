import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
  Gauge,
  LogOut,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';

import { Avatar, Badge, Button, EmptyState, Input, StatusPill } from '@/components/ui';
import { DonutChart, LinePath } from '@/components/charts';
import { useShipments, useAuth, useUI } from '@/store/providers';
import { routeDistanceKm } from '@/lib/geo';
import { formatCurrency, formatDuration } from '@/lib/format';
import {
  CHAT_THREAD,
  DVIR_REPORTS,
  DRIVER_DOCS,
  EARNING_TRIPS,
  EARNINGS,
  ELD_DAYS,
  SCORECARD,
} from '@/data/driverData';
import type { ChatMessage, DocStatus } from '@/types/enterprise';
import type { DutyStatus } from '@/types/enterprise';

function Title({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-xl font-bold text-[var(--text-primary)]">{title}</h1>
      {subtitle && <p className="text-sm text-[var(--text-muted)]">{subtitle}</p>}
    </div>
  );
}

const DUTY_COLOR: Record<DutyStatus, string> = {
  off: 'var(--status-offline)',
  sleeper: 'var(--status-idle)',
  driving: 'var(--status-active)',
  'on-duty': 'var(--ship-transit)',
};

/* ═════ Stops list ═════ */
export function StopsListPage() {
  const { shipments, loaded } = useShipments();
  const stops = useMemo(
    () =>
      shipments
        .filter((s) => s.status !== 'failed')
        .map((s) => ({
          id: s.id,
          reference: s.reference,
          address: `${s.destination.street}, ${s.destination.city}`,
          status: s.status,
          distanceKm: routeDistanceKm(s.route),
          done: s.status === 'delivered',
        }))
        .sort((a, b) => Number(a.done) - Number(b.done)),
    [shipments],
  );
  return (
    <div>
      <Title title="Today's route" subtitle={`${stops.filter((s) => !s.done).length} remaining`} />
      {!loaded ? (
        <p className="text-sm text-[var(--text-muted)]">Loading…</p>
      ) : stops.length === 0 ? (
        <EmptyState title="No stops" hint="Route is empty." icon={<MapPin className="h-5 w-5" />} />
      ) : (
        <div className="space-y-2">
          {stops.map((s, i) => (
            <Link key={s.id} to={`/driver/stops/${s.id}`}>
              <div className={`flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 transition active:scale-[.99] ${s.done ? 'opacity-60' : ''}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-sm font-bold text-[var(--text-secondary)]">{s.done ? <CheckCircle2 className="h-4 w-4 text-[var(--success)]" /> : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm font-semibold text-[var(--text-primary)]">{s.reference}</p>
                  <p className="truncate text-xs text-[var(--text-muted)]">{s.address}</p>
                </div>
                {s.done ? <Badge tone="green">Done</Badge> : <StatusPill kind="shipment" status={s.status === 'in-transit' ? 'in-transit' : s.status === 'picked-up' ? 'picked-up' : 'pending'} />}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═════ ELD / Hours of Service ═════ */
export function EldLogsPage() {
  const eld = ELD_DAYS[ELD_DAYS.length - 1]!;
  const events = eld.events;
  const totalMin = events.reduce((a, e) => a + e.minutes, 0) || 1;
  return (
    <div>
      <Title title="Hours of Service" subtitle="ELD log · Marcus Reyes · V-101" />
      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Today's duty log</p>
          {eld.violation ? <Badge tone="rose">Violation</Badge> : <Badge tone="green">Compliant</Badge>}
        </div>
        <div className="mt-3 flex h-7 w-full overflow-hidden rounded-[var(--r-xs)] bg-[var(--bg-secondary)]">
          {events.map((e) => (<div key={e.id} title={`${e.label} · ${formatDuration(e.minutes)}`} style={{ width: `${(e.minutes / totalMin) * 100}%`, backgroundColor: DUTY_COLOR[e.status] }} />))}
        </div>
        <ul className="mt-4 space-y-2">
          {events.map((e) => (
            <li key={e.id} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-[var(--text-primary)]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: DUTY_COLOR[e.status] }} />{e.label}</span>
              <span className="text-[var(--text-muted)]">{formatDuration(e.minutes)}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mb-2 mt-5 px-1 text-sm font-semibold text-[var(--text-primary)]">8-day cycle</p>
      <div className="overflow-hidden rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)]">
        {ELD_DAYS.map((d) => (
          <div key={d.date} className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-sm last:border-0">
            <span className="font-mono text-[var(--text-primary)]">{d.date.slice(5)}</span>
            <span className="text-[var(--text-secondary)]">Drive {formatDuration(d.driveMin)}</span>
            {d.violation ? <span className="text-xs font-semibold text-[var(--error)]">Violation</span> : <span className="text-xs text-[var(--success)]">OK</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════ DVIR inspection ═════ */
const DVIR_ITEMS = [
  { id: 'brakes', label: 'Brakes / air system' },
  { id: 'steer', label: 'Steering mechanism' },
  { id: 'tires', label: 'Tires & pressure' },
  { id: 'lights', label: 'Lights & reflectors' },
  { id: 'coupling', label: 'Coupling devices' },
  { id: 'wipers', label: 'Windshield wipers' },
  { id: 'mirrors', label: 'Mirrors' },
  { id: 'fluids', label: 'Fluid levels' },
];

export function DvirPage() {
  const { addToast } = useUI();
  const [items, setItems] = useState<Record<string, boolean>>(Object.fromEntries(DVIR_ITEMS.map((i) => [i.id, true])));
  const [defect, setDefect] = useState('');
  const [history, setHistory] = useState(DVIR_REPORTS);
  const defectFree = Object.values(items).every(Boolean);

  const submit = () => {
    const report = {
      id: `DVR-${Date.now().toString().slice(-4)}`,
      type: 'pre-trip' as const,
      vehicleId: 'V-101',
      at: new Date().toISOString(),
      defectFree,
      status: (defectFree ? 'filed' : 'needs-repair') as 'filed' | 'needs-repair',
      signatureName: 'Marcus Reyes',
      items: DVIR_ITEMS.map((i) => ({ id: i.id, label: i.label, ok: items[i.id] ?? true, note: !items[i.id] && defect ? defect : null })),
    };
    setHistory((h) => [report, ...h]);
    addToast(defectFree ? 'success' : 'warning', defectFree ? 'DVIR filed — defect-free.' : 'DVIR filed — defect flagged for shop.');
    setItems(Object.fromEntries(DVIR_ITEMS.map((i) => [i.id, true])));
    setDefect('');
  };

  return (
    <div>
      <Title title="Vehicle inspection" subtitle="Pre-trip DVIR · V-101" />
      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Checklist</p>
        <div className="space-y-2">
          {DVIR_ITEMS.map((it) => {
            const ok = items[it.id] ?? true;
            return (
              <button key={it.id} onClick={() => setItems((p) => ({ ...p, [it.id]: !p[it.id] }))} className="flex w-full items-center justify-between rounded-[var(--r-sm)] border border-[var(--border)] px-3.5 py-3 text-left">
                <span className="text-sm text-[var(--text-primary)]">{it.label}</span>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${ok ? 'bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)]' : 'bg-[color-mix(in_srgb,var(--error)_18%,transparent)] text-[var(--error)]'}`}>{ok ? 'OK' : '✕'}</span>
              </button>
            );
          })}
        </div>
        {!defectFree && <Input id="defect" className="mt-3" label="Defect note" value={defect} onChange={(e) => setDefect(e.target.value)} placeholder="Describe the defect..." />}
        <Button className="driver-btn mt-4 w-full" onClick={submit}>File inspection report</Button>
      </div>

      <p className="mb-2 mt-5 px-1 text-sm font-semibold text-[var(--text-primary)]">History</p>
      <div className="space-y-2">
        {history.map((r) => (
          <div key={r.id} className="flex items-center justify-between rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{r.type === 'pre-trip' ? 'Pre-trip' : 'Post-trip'} · {r.vehicleId}</p>
              <p className="text-xs text-[var(--text-muted)]">{r.at.slice(0, 10)}</p>
            </div>
            {r.defectFree ? <Badge tone="green">Defect-free</Badge> : <Badge tone="rose">Needs repair</Badge>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════ Earnings ═════ */
export function EarningsPage() {
  return (
    <div>
      <Title title="Earnings" subtitle={`Week of ${EARNINGS.weekLabel}`} />
      <div className="rounded-[var(--r-lg)] border border-[var(--accent)] bg-[var(--bg-surface)] p-5">
        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Net payout</p>
        <p className="text-4xl font-bold text-[var(--accent)]">{formatCurrency(EARNINGS.payout)}</p>
        <div className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Gross fares</span><span className="font-medium text-[var(--text-primary)]">{formatCurrency(EARNINGS.gross)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Performance bonus</span><span className="font-medium text-[var(--success)]">+{formatCurrency(EARNINGS.bonus)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Deductions</span><span className="font-medium text-[var(--error)]">−{formatCurrency(EARNINGS.deductions)}</span></div>
        </div>
        <p className="mt-3 text-xs text-[var(--text-muted)]">{EARNINGS.trips} trips · {EARNINGS.miles.toLocaleString()} mi</p>
      </div>

      <p className="mb-2 mt-5 px-1 text-sm font-semibold text-[var(--text-primary)]">Recent trips</p>
      <div className="overflow-hidden rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)]">
        {EARNING_TRIPS.map((t) => (
          <div key={t.id} className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 last:border-0">
            <div>
              <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">{t.id}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.date} · {t.stops} stops · {t.miles} mi</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[var(--text-primary)]">{formatCurrency(t.amount)}</p>
              <p className={`text-[10px] font-semibold ${t.status === 'paid' ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}`}>{t.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════ Documents ═════ */
const DOC_TONE: Record<DocStatus, 'green' | 'gold' | 'rose'> = { valid: 'green', expiring: 'gold', expired: 'rose' };

export function DocumentsPage() {
  return (
    <div>
      <Title title="Documents" subtitle="License, medical, endorsements & registrations" />
      <div className="space-y-2.5">
        {DRIVER_DOCS.map((d) => (
          <div key={d.id} className="flex items-center justify-between rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"><FileText className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{d.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{d.type}{d.expiresAt ? ` · exp ${d.expiresAt}` : ''}</p>
              </div>
            </div>
            <Badge tone={DOC_TONE[d.status]}>{d.status}</Badge>
          </div>
        ))}
      </div>
      <Button variant="outline" className="driver-btn mt-4 w-full">Upload document</Button>
    </div>
  );
}

/* ═════ Messages ═════ */
export function MessagesPage() {
  const { addToast } = useUI();
  const [messages, setMessages] = useState<ChatMessage[]>(CHAT_THREAD.messages);
  const [text, setText] = useState('');

  const send = () => {
    if (!text.trim()) return;
    const msg: ChatMessage = { id: `m${Date.now()}`, from: 'driver', at: new Date().toISOString(), text: text.trim() };
    setMessages((m) => [...m, msg]);
    setText('');
    addToast('success', 'Message sent to dispatch.');
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <div className="mb-3 flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
        <Avatar name="Priya Nair" size={36} />
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">Dispatch</p>
          <p className="text-[11px] text-[var(--success)]">● Online</p>
        </div>
      </div>
      <div className="flex-1 space-y-2.5 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'driver' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[78%] rounded-[var(--r-lg)] px-3.5 py-2.5 text-sm ${m.from === 'driver' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)]'}`}>
              {m.text}
              <p className={`mt-1 text-[10px] ${m.from === 'driver' ? 'text-white/70' : 'text-[var(--text-muted)]'}`}>{new Date(m.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Message dispatch..." className="h-12 flex-1 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]" />
        <button onClick={send} className="flex h-12 w-12 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent)] text-white"><Send className="h-5 w-5" /></button>
      </div>
    </div>
  );
}

/* ═════ Performance ═════ */
export function PerformancePage() {
  const s = SCORECARD;
  return (
    <div>
      <Title title="Performance" subtitle="Your driving scorecard this week" />
      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-col items-center">
          <DonutChart value={s.score} size={150} label={`${s.score}`} sublabel="driver score" />
          <div className="mt-2 flex items-center gap-1 text-[var(--warning)]">
            <Star className="h-4 w-4 fill-[var(--warning)]" />
            <span className="text-sm font-semibold">Rank #{s.rank} of {s.totalDrivers}</span>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            { icon: TrendingUp, label: 'On-time', value: `${s.onTimePct}%` },
            { icon: Clock, label: 'Avg idle', value: `${s.avgIdleMin} min` },
            { icon: Gauge, label: 'Fuel eff.', value: `${s.fuelEfficiencyMpg} mpg` },
            { icon: AlertTriangle, label: 'Hard events', value: `${s.hardEvents}` },
          ].map((m) => (
            <div key={m.label} className="rounded-[var(--r-md)] bg-[var(--bg-secondary)] p-3.5">
              <m.icon className="h-4 w-4 text-[var(--accent)]" />
              <p className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">{m.value}</p>
              <p className="text-[11px] text-[var(--text-muted)]">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <p className="mb-2 text-sm font-semibold text-[var(--text-primary)]">7-day score trend</p>
        <LinePath values={s.weeklyTrend} width={320} height={90} />
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-[var(--r-lg)] border border-[var(--border)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] p-4">
        <Award className="h-6 w-6 text-[var(--accent)]" />
        <p className="text-sm text-[var(--text-primary)]">Maintain a score above 90 to keep your <span className="font-semibold">performance bonus</span>.</p>
      </div>
    </div>
  );
}

/* ═════ More (hub) ═════ */
export function DriverMorePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const links = [
    { to: '/driver/inspection', icon: ClipboardList, label: 'Vehicle inspection', desc: 'File a DVIR' },
    { to: '/driver/documents', icon: FileText, label: 'Documents', desc: 'Licenses & certs' },
    { to: '/driver/performance', icon: TrendingUp, label: 'Performance', desc: 'Scorecard & rank' },
    { to: '/driver/messages', icon: MessageSquare, label: 'Messages', desc: 'Dispatch chat' },
  ];
  return (
    <div>
      <Title title="More" />
      <div className="mb-4 flex items-center gap-3 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <Avatar name={user?.name ?? 'Driver'} size={44} />
        <div className="flex-1">
          <p className="text-sm font-bold text-[var(--text-primary)]">{user?.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{user?.email}</p>
        </div>
        <ShieldCheck className="h-5 w-5 text-[var(--success)]" />
      </div>
      <div className="space-y-2">
        {links.map((l) => (
          <Link key={l.to} to={l.to}>
            <div className="flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 transition active:scale-[.99]">
              <span className="flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] bg-[var(--bg-secondary)] text-[var(--accent)]"><l.icon className="h-5 w-5" /></span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{l.label}</p>
                <p className="text-xs text-[var(--text-muted)]">{l.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
          </Link>
        ))}
      </div>
      <button
        onClick={() => { logout(); navigate('/'); }}
        className="driver-btn mt-4 flex w-full items-center justify-center gap-2 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] py-3.5 text-sm font-semibold text-[var(--error)]"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );
}
