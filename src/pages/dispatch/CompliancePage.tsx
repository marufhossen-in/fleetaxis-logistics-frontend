import { AlertTriangle, ClipboardCheck, Clock, ShieldAlert } from 'lucide-react';

import { ProGate, PlanBadge } from '@/components/plan';
import { PageHeader, StatCard } from '@/components/shared';
import { Badge } from '@/components/ui';
import { DVIR_REPORTS, ELD_DAYS } from '@/data/driverData';
import { formatDuration } from '@/lib/format';
import type { DutyStatus } from '@/types/enterprise';

const DUTY_COLOR: Record<DutyStatus, string> = {
  off: 'var(--status-offline)',
  sleeper: 'var(--status-idle)',
  driving: 'var(--status-active)',
  'on-duty': 'var(--ship-transit)',
};

function Content() {
  const today = ELD_DAYS[ELD_DAYS.length - 1]!;
  const events = today.events;
  const totalMin = events.reduce((a, e) => a + e.minutes, 0) || 1;
  const violations = ELD_DAYS.filter((d) => d.violation).length;
  const openDefects = DVIR_REPORTS.filter((r) => r.status === 'needs-repair').length;
  const cyclePct = Math.round((today.cycleMinUsed / (70 * 60)) * 100);

  return (
    <div>
      <PageHeader
        title="Compliance & ELD"
        subtitle="Hours-of-Service logs, cycle limits, and inspection reports."
        actions={<PlanBadge />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="HOS violations (8d)" value={violations} icon={<ShieldAlert className="h-5 w-5" />} hint="Drive > 11h" />
        <StatCard label="Drive hours today" value={formatDuration(today.driveMin)} icon={<Clock className="h-5 w-5" />} hint="D-101 · Marcus" />
        <StatCard label="Cycle used" value={`${cyclePct}%`} icon={<Clock className="h-5 w-5" />} hint="70h / 8 days" />
        <StatCard label="Open defects" value={openDefects} icon={<AlertTriangle className="h-5 w-5" />} hint="From DVIR" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's duty log */}
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Today's duty log</p>
          <p className="text-xs text-[var(--text-muted)]">Marcus Reyes · V-101 · {today.date}</p>
          <div className="mt-4 flex h-7 w-full overflow-hidden rounded-[var(--r-xs)] bg-[var(--bg-secondary)]">
            {events.map((e) => (
              <div
                key={e.id}
                title={`${e.label} · ${formatDuration(e.minutes)}`}
                style={{ width: `${(e.minutes / totalMin) * 100}%`, backgroundColor: DUTY_COLOR[e.status] }}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {(['driving', 'on-duty', 'sleeper', 'off'] as DutyStatus[]).map((s) => (
              <span key={s} className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: DUTY_COLOR[s] }} />
                {s === 'on-duty' ? 'On-duty' : s}
              </span>
            ))}
          </div>
          <ul className="mt-4 space-y-2">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[var(--text-primary)]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: DUTY_COLOR[e.status] }} />
                  {e.label}
                </span>
                <span className="text-[var(--text-muted)]">{formatDuration(e.minutes)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 8-day cycle */}
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">8-day cycle history</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Drive</th>
                  <th className="py-2 pr-3 font-medium">On-duty</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {ELD_DAYS.map((d) => (
                  <tr key={d.date} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-3 font-mono text-[var(--text-primary)]">{d.date.slice(5)}</td>
                    <td className="py-2 pr-3 text-[var(--text-secondary)]">{formatDuration(d.driveMin)}</td>
                    <td className="py-2 pr-3 text-[var(--text-secondary)]">{formatDuration(d.onDutyMin)}</td>
                    <td className="py-2">
                      {d.violation ? (
                        <Badge tone="rose">Violation</Badge>
                      ) : (
                        <Badge tone="green">OK</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* DVIR */}
      <div className="mt-6 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <ClipboardCheck className="h-4 w-4 text-[var(--accent)]" /> Vehicle inspection reports (DVIR)
        </p>
        <div className="space-y-3">
          {DVIR_REPORTS.map((r) => (
            <div key={r.id} className="rounded-[var(--r-md)] border border-[var(--border)] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {r.type === 'pre-trip' ? 'Pre-trip' : 'Post-trip'} · {r.vehicleId}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{r.at.slice(0, 10)} · signed {r.signatureName}</p>
                </div>
                {r.defectFree ? <Badge tone="green">Defect-free</Badge> : <Badge tone="rose">Needs repair</Badge>}
              </div>
              {!r.defectFree && (
                <ul className="mt-3 space-y-1.5">
                  {r.items.filter((i) => !i.ok).map((i) => (
                    <li key={i.id} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                      <span><span className="font-medium text-[var(--text-primary)]">{i.label}:</span> {i.note}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CompliancePage() {
  return (
    <ProGate feature="Compliance & ELD" icon={<ShieldAlert className="h-7 w-7" />}>
      <Content />
    </ProGate>
  );
}
