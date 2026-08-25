import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  DollarSign,
  Gauge,
  MapPin,
  MessageSquare,
  Navigation,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';

import { Button, EmptyState, Input, StatusPill, Textarea } from '@/components/ui';
import { SignaturePad } from '@/components/SignaturePad';
import { useShipments, useUI } from '@/store/providers';
import { routeDistanceKm, etaMinutes } from '@/lib/geo';
import { formatCurrency, formatDistance, formatDuration } from '@/lib/format';
import { CHAT_THREAD, EARNINGS, ELD_DAYS, SCORECARD } from '@/data/driverData';
import type { DeliveryEvent, Shipment, ShipmentStatus, StopLite } from '@/types';
import type { SignaturePoint } from '@/types/enterprise';

function toStops(shipments: Shipment[]): StopLite[] {
  return shipments
    .filter((s) => s.status !== 'delivered' && s.status !== 'failed')
    .map((s) => {
      const dist = routeDistanceKm(s.route);
      return {
        id: s.id,
        shipmentId: s.id,
        reference: s.reference,
        address: `${s.destination.street}, ${s.destination.city}`,
        window: '8am–6pm',
        status: s.status === 'in-transit' ? 'en-route' : s.status === 'picked-up' ? 'arrived' : 'pending',
        distanceKm: dist,
        etaMin: Math.round(etaMinutes(dist, 55)),
        customerName: s.destination.city,
      } satisfies StopLite;
    })
    .sort((a, b) => a.etaMin - b.etaMin);
}



export function DriverHomePage() {
  const { shipments, loaded } = useShipments();
  const stops = useMemo(() => toStops(shipments), [shipments]);
  const next = stops[0];
  const eld = ELD_DAYS[ELD_DAYS.length - 1]!;
  const drivePct = Math.min(100, Math.round((eld.driveMin / 660) * 100));
  const lastMsg = CHAT_THREAD.messages[CHAT_THREAD.messages.length - 1]!;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Good to go, Marcus</h1>
      </div>

      {/* ELD / Hours of Service */}
      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"><ShieldCheck className="h-4 w-4 text-[var(--accent)]" /> Hours of Service</p>
          {eld.violation ? <span className="rounded-full bg-[color-mix(in_srgb,var(--error)_16%,transparent)] px-2 py-0.5 text-[10px] font-bold text-[var(--error)]">VIOLATION</span> : <span className="text-[10px] font-bold text-[var(--success)]">COMPLIANT</span>}
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{formatDuration(eld.driveMin)}</p>
            <p className="text-xs text-[var(--text-muted)]">of 11h drive limit</p>
          </div>
          <span className="text-xs font-medium text-[var(--text-secondary)]">{formatDuration(eld.remainingDriveMin)} left</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-secondary)]">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${drivePct}%` }} />
        </div>
      </div>

      {/* Earnings + Performance */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/driver/earnings" className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--r-sm)] bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-[var(--success)]"><DollarSign className="h-4 w-4" /></span>
            <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
          </div>
          <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{formatCurrency(EARNINGS.payout)}</p>
          <p className="text-[11px] text-[var(--text-muted)]">This week · {EARNINGS.trips} trips</p>
        </Link>
        <Link to="/driver/performance" className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--r-sm)] bg-[var(--accent-soft)] text-[var(--accent)]"><TrendingUp className="h-4 w-4" /></span>
            <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
          </div>
          <div className="mt-2 flex items-end gap-1">
            <p className="text-xl font-bold text-[var(--text-primary)]">{SCORECARD.score}</p>
            <Star className="mb-1 h-3.5 w-3.5 fill-[var(--warning)] text-[var(--warning)]" />
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">Rank #{SCORECARD.rank} of {SCORECARD.totalDrivers}</p>
        </Link>
      </div>

      {/* Next stop */}
      {!loaded ? (
        <p className="text-sm text-[var(--text-muted)]">Loading stops…</p>
      ) : next ? (
        <div>
          <p className="mb-2 px-1 text-sm font-semibold text-[var(--text-primary)]">Next stop</p>
          <Link to={`/driver/stops/${next.id}`}>
            <div className="rounded-[var(--r-lg)] border border-[var(--accent)] bg-[var(--bg-surface)] p-4 transition active:scale-[.99]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-sm font-bold text-[var(--text-primary)]">{next.reference}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-[var(--text-secondary)]"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />{next.address}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-[var(--text-muted)]" />
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]"><Navigation className="h-4 w-4" />{formatDistance(next.distanceKm)}</span>
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]"><Clock className="h-4 w-4" />{formatDuration(next.etaMin ?? 0)}</span>
              </div>
            </div>
          </Link>
        </div>
      ) : (
        <EmptyState title="All stops complete" hint="No remaining deliveries today. Great work." icon={<CheckCircle2 className="h-5 w-5" />} />
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { to: '/driver/inspection', icon: ClipboardList, label: 'DVIR' },
          { to: '/driver/logs', icon: ShieldCheck, label: 'Logs' },
          { to: '/driver/messages', icon: MessageSquare, label: 'Messages' },
        ].map((a) => (
          <Link key={a.to} to={a.to}>
            <div className="flex flex-col items-center gap-2 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 transition active:scale-[.97]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--accent)]"><a.icon className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-[var(--text-primary)]">{a.label}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Message preview */}
      <Link to="/driver/messages">
        <div className="flex items-center gap-3 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 transition active:scale-[.99]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"><MessageSquare className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Dispatch</p>
            <p className="truncate text-xs text-[var(--text-muted)]">{lastMsg.text}</p>
          </div>
          {CHAT_THREAD.unread > 0 && <span className="rounded-full bg-[var(--error)] px-1.5 py-0.5 text-[10px] font-bold text-white">{CHAT_THREAD.unread}</span>}
        </div>
      </Link>

      {/* Remaining stops */}
      {stops.length > 0 && (
        <div>
          <p className="mb-2 px-1 text-sm font-semibold text-[var(--text-primary)]">Remaining stops ({stops.length})</p>
          <div className="space-y-2">
            {stops.map((s, i) => (
              <Link key={s.id} to={`/driver/stops/${s.id}`}>
                <div className="flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 transition active:scale-[.99]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-sm font-bold text-[var(--text-secondary)]">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-sm font-semibold text-[var(--text-primary)]">{s.reference}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">{s.address}</p>
                  </div>
                  <StatusPill kind="shipment" status={s.status === 'en-route' ? 'in-transit' : s.status === 'arrived' ? 'picked-up' : 'pending'} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const ADVANCE: Record<ShipmentStatus, ShipmentStatus | null> = {
  pending: 'picked-up',
  'picked-up': 'in-transit',
  'in-transit': 'delivered',
  delayed: 'in-transit',
  delivered: null,
  failed: null,
};

export function StopDetailPage() {
  const { stopId = '' } = useParams();
  const navigate = useNavigate();
  const { shipments, updateStatus } = useShipments();
  const { addToast } = useUI();
  const shipment = shipments.find((s) => s.id === stopId);

  const [signature, setSignature] = useState<SignaturePoint[]>([]);
  const [minutes, setMinutes] = useState('15');
  const [note, setNote] = useState('');
  const [reporting, setReporting] = useState(false);

  if (!shipment) {
    return <EmptyState title="Stop not found" hint="This stop may have been completed." icon={<MapPin className="h-5 w-5" />} actionLabel="Back to stops" onAction={() => navigate('/driver')} />;
  }

  const nextStatus = ADVANCE[shipment.status];
  const canComplete = nextStatus === 'delivered' && signature.length > 5;

  const advance = () => {
    if (!nextStatus) return;
    const event: DeliveryEvent = {
      id: `E-${Date.now()}`,
      at: new Date().toISOString(),
      kind: nextStatus === 'delivered' ? 'delivered' : 'note',
      summary: nextStatus === 'delivered' ? `Delivered — POD captured (${signature.length} signature points)` : `Status advanced to ${nextStatus}`,
    };
    updateStatus(shipment.id, nextStatus, event);
    addToast('success', nextStatus === 'delivered' ? 'Delivery confirmed — POD captured.' : `Status updated to ${nextStatus}.`);
    if (nextStatus === 'delivered') navigate('/driver');
  };

  const reportDelay = async () => {
    setReporting(true);
    await new Promise((r) => setTimeout(r, 500));
    const event: DeliveryEvent = { id: `E-${Date.now()}`, at: new Date().toISOString(), kind: 'delay', summary: `Driver reported ${minutes} min delay${note ? ` — ${note}` : ''}` };
    updateStatus(shipment.id, shipment.status === 'in-transit' || shipment.status === 'picked-up' ? 'delayed' : shipment.status, event);
    addToast('warning', `Delay of ${minutes} min reported to dispatch.`);
    setNote('');
    setReporting(false);
  };

  const arrived = shipment.status === 'picked-up' || shipment.status === 'in-transit' || shipment.status === 'delivered';

  return (
    <div className="space-y-5">
      <Link to="/driver" className="text-sm font-medium text-[var(--accent)]">← Back to route</Link>

      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-lg font-bold text-[var(--text-primary)]">{shipment.reference}</p>
          <StatusPill kind="shipment" status={shipment.status} />
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <p className="flex items-start gap-2 text-[var(--text-secondary)]"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />{shipment.destination.street}, {shipment.destination.city}, {shipment.destination.state} {shipment.destination.zip}</p>
          <p className="flex items-center gap-2 text-[var(--text-muted)]"><Clock className="h-4 w-4" /> Window 8am–6pm</p>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-[var(--r-sm)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-3 py-2 text-sm text-[var(--text-primary)]">
          <Gauge className="h-4 w-4 text-[var(--accent)]" /> {routeDistanceKm(shipment.route).toFixed(1)} km route
        </div>
      </div>

      {/* Workflow */}
      <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Delivery workflow</p>
        <div className="mb-4 flex items-center gap-2">
          {['Arrived', 'Unload', 'POD'].map((step, i) => {
            const done = (i === 0 && arrived) || (i === 1 && shipment.status === 'in-transit') || (i === 2 && shipment.status === 'delivered');
            return (
              <div key={step} className="flex flex-1 items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${done ? 'bg-[var(--success)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}>{done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</span>
                <span className="text-xs text-[var(--text-secondary)]">{step}</span>
              </div>
            );
          })}
        </div>
        {nextStatus && nextStatus !== 'delivered' && (
          <Button className="driver-btn w-full" onClick={advance}>Mark as {nextStatus.replace('-', ' ')}</Button>
        )}
        {nextStatus === 'delivered' && (
          <>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">Capture proof of delivery signature</p>
            <SignaturePad onChange={setSignature} height={150} />
            <Button className="driver-btn mt-3 w-full" disabled={!canComplete} onClick={advance}>Complete delivery</Button>
            {!canComplete && <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">A signature is required to complete delivery.</p>}
          </>
        )}
        {shipment.status === 'delivered' && (
          <div className="flex items-center justify-center gap-2 rounded-[var(--r-sm)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)] py-3 text-sm font-semibold text-[var(--success)]"><CheckCircle2 className="h-4 w-4" /> Delivered — POD on file</div>
        )}
      </div>

      {/* Delay report */}
      {shipment.status !== 'delivered' && (
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Report a delay</p>
          <div className="space-y-3">
            <Input id="minutes" type="number" label="Delay (minutes)" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            <Textarea id="note" label="Note (optional)" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Traffic, access issue..." />
            <Button variant="outline" className="driver-btn w-full" loading={reporting} onClick={reportDelay}>Report delay to dispatch</Button>
          </div>
        </div>
      )}
    </div>
  );
}
