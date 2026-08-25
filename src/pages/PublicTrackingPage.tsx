import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Package, Search } from 'lucide-react';
import gsap from 'gsap';

import { Button, EmptyState, Skeleton, StatusPill } from '@/components/ui';
import { FleetMap } from '@/components/FleetMap';
import { SHIP_STATUS_META } from '@/components/ui';
import { geofenceService, trackService } from '@/lib/api';
import { formatDuration } from '@/lib/format';
import type { CustomerTrackingView, Geofence, Vehicle, GpsPing } from '@/types';

export default function PublicTrackingPage() {
  const { shipmentId = '' } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState<CustomerTrackingView | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [query, setQuery] = useState(shipmentId);
  const tlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setView(null);
    trackService
      .publicTrack(shipmentId)
      .then((v) => {
        if (!active) return;
        if (v) setView(v);
        else setNotFound(true);
      })
      .catch(() => active && setNotFound(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [shipmentId]);

  useEffect(() => {
    geofenceService.list().then(setGeofences).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!view || !tlRef.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.fromTo(
        '.fa-tl-row',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.07 },
      );
    }, tlRef);
    return () => ctx.revert();
  }, [view]);

  const synthetic = useMemo(() => {
    if (!view?.currentLocation) return null;
    const ping: GpsPing = view.currentLocation;
    const vehicle: Vehicle = {
      id: 'tracked',
      plate: 'LIVE',
      makeModel: view.reference,
      driverId: null,
      status: 'active',
      mileage: 0,
      maintenanceDueMiles: null,
    };
    return { vehicle, ping };
  }, [view]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Shipment tracking</p>
          <h1 className="font-mono text-2xl font-bold text-[var(--text-primary)]">{shipmentId}</h1>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && query && navigate(`/track/${query}`)}
              className="h-11 w-48 rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              placeholder="Track another…"
            />
          </div>
        </div>
      </div>

      {loading && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-[380px]" />
          <div className="space-y-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-64" />
          </div>
        </div>
      )}

      {notFound && (
        <EmptyState
          title={`No shipment found for ${shipmentId}`}
          hint="Double-check the reference and try again. Try SHP-1041, SHP-1043 or SHP-1047."
          icon={<Package className="h-5 w-5" />}
          actionLabel="Track a sample"
          onAction={() => navigate('/track/SHP-1041')}
        />
      )}

      {view && !loading && (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <FleetMap
              vehicles={synthetic ? [synthetic.vehicle] : []}
              pings={synthetic ? { tracked: synthetic.ping } : {}}
              geofences={geofences}
              showLegend={false}
              className="h-[380px] sm:h-[440px]"
            />
            <div className="flex flex-wrap items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3">
              <MapPin className="h-4 w-4 text-[var(--accent)]" />
              <span className="text-sm text-[var(--text-secondary)]">
                Delivering to{' '}
                <span className="font-semibold text-[var(--text-primary)]">
                  {view.destination.city}, {view.destination.state}
                </span>
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* ETA banner */}
            <div
              className="rounded-[var(--r-lg)] border p-5"
              style={{
                borderColor: view.delayMinutes ? 'var(--ship-delayed)' : 'var(--border)',
                background: view.delayMinutes ? 'color-mix(in srgb, var(--ship-delayed) 8%, transparent)' : 'var(--bg-surface)',
              }}
            >
              <div className="flex items-center justify-between">
                <StatusPill kind="shipment" status={view.status} pulse={view.status === 'in-transit'} />
                {view.delayMinutes ? (
                  <span className="text-xs font-semibold text-[var(--ship-delayed)]">+{view.delayMinutes} min delay</span>
                ) : null}
              </div>
              <p className="mt-3 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                {view.status === 'delivered' ? 'Delivered' : 'Estimated arrival'}
              </p>
              <p className="text-3xl font-bold text-[var(--text-primary)]">
                {view.etaMinutes ? formatDuration(view.etaMinutes) : '—'}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {view.distanceToDestinationKm > 0
                  ? `${view.distanceToDestinationKm.toFixed(1)} km to destination`
                  : 'At destination'}
              </p>
            </div>

            {/* Timeline */}
            <div ref={tlRef} className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
              <p className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Status history</p>
              <ol className="relative space-y-5 border-l border-[var(--border)] pl-5">
                {[...view.events].reverse().map((ev) => {
                  const meta = SHIP_STATUS_META[ev.kind === 'delivered' ? 'delivered' : ev.kind === 'failed' ? 'failed' : ev.kind === 'delay' ? 'delayed' : 'in-transit'];
                  return (
                    <li key={ev.id} className="fa-tl-row relative">
                      <span
                        className="absolute -left-[27px] top-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-surface)]"
                        style={{ backgroundColor: meta.color }}
                      />
                      <p className="text-sm font-medium text-[var(--text-primary)]">{ev.summary}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {new Date(ev.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            <Button variant="outline" className="w-full" onClick={() => navigator.share ? navigator.share({ title: `Track ${view.reference}` }).catch(() => undefined) : undefined}>
              Share tracking link
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
