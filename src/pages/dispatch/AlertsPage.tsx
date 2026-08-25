import { useMemo } from 'react';
import { AlertOctagon, AlertTriangle, Bell, Check, CheckCheck, Clock, Wrench } from 'lucide-react';

import { Badge, Button, EmptyState } from '@/components/ui';
import { PageHeader, StatCard } from '@/components/shared';
import { useAlerts } from '@/store/providers';
import { relativeTime } from '@/lib/format';
import type { AlertKind, AlertSeverity, OpsAlert } from '@/types';

const SEVERITY_RANK: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };
const SEVERITY_COLOR: Record<AlertSeverity, string> = {
  critical: 'var(--error)',
  warning: 'var(--warning)',
  info: 'var(--accent)',
};
const KIND_META: Record<AlertKind, { icon: typeof Clock; label: string }> = {
  idle: { icon: Clock, label: 'Idle' },
  delay: { icon: AlertTriangle, label: 'Delay' },
  'geofence-exit': { icon: AlertOctagon, label: 'Geofence' },
  'maintenance-due': { icon: Wrench, label: 'Maintenance' },
};

export default function AlertsPage() {
  const { alerts, loaded, ack, ackAll } = useAlerts();

  const sorted = useMemo(
    () => [...alerts].sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]),
    [alerts],
  );
  const unacked = alerts.filter((a) => !a.acked);

  return (
    <div>
      <PageHeader
        title="Alerts"
        subtitle="Triage operational signals by severity."
        actions={
          unacked.length > 0 ? (
            <Button variant="outline" size="sm" onClick={ackAll}>
              <CheckCheck className="h-4 w-4" /> Ack all ({unacked.length})
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Critical" value={alerts.filter((a) => a.severity === 'critical' && !a.acked).length} icon={<AlertOctagon className="h-5 w-5" />} />
        <StatCard label="Warnings" value={alerts.filter((a) => a.severity === 'warning' && !a.acked).length} icon={<AlertTriangle className="h-5 w-5" />} />
        <StatCard label="Unacknowledged" value={unacked.length} icon={<Bell className="h-5 w-5" />} />
      </div>

      {loaded && sorted.length === 0 ? (
        <EmptyState title="No alerts" hint="All clear — no operational signals right now." icon={<Check className="h-5 w-5" />} />
      ) : (
        <div className="space-y-2.5">
          {sorted.map((a) => (
            <AlertCard key={a.id} alert={a} onAck={() => ack(a.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert, onAck }: { alert: OpsAlert; onAck: () => void }) {
  const meta = KIND_META[alert.kind];
  const color = SEVERITY_COLOR[alert.severity];
  const Icon = meta.icon;
  return (
    <div
      className={`flex items-center gap-4 rounded-[var(--r-md)] border bg-[var(--bg-surface)] px-4 py-3.5 transition ${
        alert.acked ? 'opacity-60' : ''
      }`}
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--r-sm)]"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={alert.severity === 'critical' ? 'rose' : alert.severity === 'warning' ? 'gold' : 'blue'}>{meta.label}</Badge>
          {alert.vehicleId && <span className="font-mono text-xs text-[var(--text-muted)]">{alert.vehicleId}</span>}
          {alert.shipmentId && <span className="font-mono text-xs text-[var(--text-muted)]">{alert.shipmentId}</span>}
        </div>
        <p className="mt-1 text-sm text-[var(--text-primary)]">{alert.message}</p>
        <p className="text-xs text-[var(--text-muted)]">{relativeTime(alert.at)}</p>
      </div>
      {alert.acked ? (
        <span className="flex items-center gap-1 text-xs font-medium text-[var(--success)]">
          <Check className="h-4 w-4" /> Acked
        </span>
      ) : (
        <Button size="sm" variant="outline" onClick={onAck}>
          Acknowledge
        </Button>
      )}
    </div>
  );
}
