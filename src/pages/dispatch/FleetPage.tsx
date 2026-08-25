import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Brain, Gauge, Lock, MapPin, Route, ShieldCheck, Truck, Zap } from 'lucide-react';

import { Badge, EmptyState, SearchInput, StatusPill } from '@/components/ui';
import { PageHeader, StatCard } from '@/components/shared';
import { FleetMap } from '@/components/FleetMap';
import { useUpgrade } from '@/components/plan';
import { useSubscription } from '@/store/SubscriptionStore';
import { driverService, geofenceService } from '@/lib/api';
import { useFleet } from '@/store/FleetStore';
import { formatSpeed } from '@/lib/format';
import type { Driver, Geofence } from '@/types';

export default function FleetPage() {
  const { vehicles, pings, loaded } = useFleet();
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    geofenceService.list().then(setGeofences).catch(() => undefined);
    driverService.list().then(setDrivers).catch(() => undefined);
  }, []);

  const activeCount = vehicles.filter((v) => v.status === 'active').length;
  const avgSpeed = useMemo(() => {
    const speeds = Object.values(pings).map((p) => p.speedKmh);
    return speeds.length ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : 0;
  }, [pings]);

  const filtered = vehicles.filter(
    (v) => v.id.toLowerCase().includes(query.toLowerCase()) || v.plate.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = vehicles.find((v) => v.id === selectedId) ?? null;
  const selectedDriver = selected?.driverId ? drivers.find((d) => d.id === selected.driverId) ?? null : null;

  return (
    <div>
      <PageHeader title="Fleet operations" subtitle="Live vehicle tracking with 3-second GPS pings." />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active vehicles" value={`${activeCount}/${vehicles.length}`} icon={<Truck className="h-5 w-5" />} delta={4.2} />
        <StatCard label="Avg. speed" value={formatSpeed(avgSpeed)} icon={<Gauge className="h-5 w-5" />} hint="Across live pings" />
        <StatCard label="Geofences" value={geofences.length} icon={<MapPin className="h-5 w-5" />} hint="Depots & zones" />
        <StatCard label="Moving now" value={Object.values(pings).filter((p) => p.speedKmh > 0).length} icon={<Activity className="h-5 w-5" />} delta={2.1} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          <FleetMap
            vehicles={vehicles}
            pings={pings}
            geofences={geofences}
            selectedId={selectedId}
            onSelect={setSelectedId}
            className="h-[460px] lg:h-[560px]"
          />
        </div>

        <div className="space-y-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search vehicles…" />

          <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)]">
            <div className="border-b border-[var(--border)] px-4 py-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Vehicles</p>
              <p className="text-xs text-[var(--text-muted)]">{filtered.length} shown</p>
            </div>
            <div className="max-h-[420px] overflow-y-auto lg:max-h-[510px]">
              {filtered.map((v) => {
                const ping = pings[v.id];
                const isSel = selectedId === v.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedId(isSel ? null : v.id)}
                    className={`flex w-full items-center gap-3 border-b border-[var(--border)] px-4 py-3 text-left transition last:border-0 ${
                      isSel ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-secondary)]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          v.status === 'active' ? 'var(--status-active)' : v.status === 'idle' ? 'var(--status-idle)' : v.status === 'maintenance' ? 'var(--status-maintenance)' : 'var(--status-offline)',
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{v.id}</p>
                      <p className="truncate text-xs text-[var(--text-muted)]">{v.plate} · {v.makeModel}</p>
                    </div>
                    {ping && <span className="text-xs font-medium text-[var(--text-secondary)]">{formatSpeed(ping.speedKmh)}</span>}
                  </button>
                );
              })}
              {!loaded && <p className="px-4 py-6 text-sm text-[var(--text-muted)]">Loading vehicles…</p>}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="mt-6 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Truck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-base font-bold text-[var(--text-primary)]">{selected.id} · {selected.plate}</p>
                <p className="text-sm text-[var(--text-secondary)]">{selected.makeModel}</p>
              </div>
            </div>
            <StatusPill status={selected.status} pulse={selected.status === 'active'} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Driver" value={selectedDriver?.name ?? 'Unassigned'} />
            <Detail label="Speed" value={pings[selected.id] ? formatSpeed(pings[selected.id]!.speedKmh) : '—'} />
            <Detail label="Mileage" value={`${selected.mileage.toLocaleString()} mi`} />
            <Detail label="Maintenance due" value={selected.maintenanceDueMiles ? `${selected.maintenanceDueMiles.toLocaleString()} mi` : '—'} />
          </div>
          {selectedDriver && (
            <div className="mt-4 flex items-center gap-2">
              <Badge tone="blue">{selectedDriver.phone}</Badge>
              <Badge tone="muted">Shift {selectedDriver.shiftStart}–{selectedDriver.shiftEnd}</Badge>
            </div>
          )}
        </div>
      )}
      {!selected && !loaded && (
        <div className="mt-6">
          <EmptyState title="No vehicles" hint="Vehicle data is loading." icon={<Truck className="h-5 w-5" />} />
        </div>
      )}

      <Capabilities />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--r-sm)] bg-[var(--bg-secondary)] px-3 py-2.5">
      <p className="text-xs text-[var(--text-muted)]">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">{value}</p>
    </div>
  );
}

function Capabilities() {
  const navigate = useNavigate();
  const { isPro } = useSubscription();
  const { open } = useUpgrade();
  const items = [
    { to: '/dispatch/analytics', icon: Brain, title: 'Advanced Analytics', desc: 'Predictive ETAs, fuel economics & AI insights' },
    { to: '/dispatch/optimize', icon: Route, title: 'Route Optimizer', desc: 'Nearest-neighbor sequencing with km savings' },
    { to: '/dispatch/compliance', icon: ShieldCheck, title: 'Compliance & ELD', desc: 'Hours-of-Service logs & inspection reports' },
  ];
  return (
    <div className="mt-8">
      <div className="mb-3 flex items-center gap-2">
        <p className="text-sm font-semibold text-[var(--text-primary)]">Enterprise capabilities</p>
        {!isPro && <span className="rounded-full bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">PRO</span>}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((it) => {
          const locked = !isPro;
          return (
            <button
              key={it.to}
              onClick={() => (locked ? open(it.title) : navigate(it.to))}
              className="group rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 text-left transition hover:border-[var(--accent)] hover:shadow-[var(--shadow-base)]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <it.icon className="h-5 w-5" />
                </span>
                {locked ? (
                  <span className="flex items-center gap-1 rounded-full bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                    <Lock className="h-3 w-3" /> PRO
                  </span>
                ) : (
                  <Zap className="h-4 w-4 text-[var(--success)]" />
                )}
              </div>
              <p className="mt-3 text-sm font-bold text-[var(--text-primary)]">{it.title}</p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{it.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
