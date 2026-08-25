import { useMemo, useState } from 'react';
import { MapPin, Package, Truck } from 'lucide-react';

import { EmptyState, EtaBadge, StatusPill, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/shared';
import { useShipments } from '@/store/providers';
import { formatDateTime } from '@/lib/format';
import { routeDistanceKm } from '@/lib/geo';
import type { ShipmentStatus, ShipmentStatusFilter } from '@/types';

const FILTERS: ShipmentStatusFilter[] = ['all', 'pending', 'picked-up', 'in-transit', 'delayed', 'delivered', 'failed'];

export default function ShipmentsPage() {
  const { shipments, loaded } = useShipments();
  const [filter, setFilter] = useState<ShipmentStatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<ShipmentStatusFilter, number> = {
      all: shipments.length,
      pending: 0,
      'picked-up': 0,
      'in-transit': 0,
      delayed: 0,
      delivered: 0,
      failed: 0,
    };
    shipments.forEach((s) => {
      c[s.status as ShipmentStatus] += 1;
    });
    return c;
  }, [shipments]);

  const filtered = filter === 'all' ? shipments : shipments.filter((s) => s.status === filter);
  const selected = shipments.find((s) => s.id === selectedId) ?? null;

  return (
    <div>
      <PageHeader title="Shipment board" subtitle="Track every shipment through its lifecycle." />

      <div className="mb-5 overflow-x-auto">
        <Tabs
          tabs={FILTERS.map((f) => ({ value: f, label: f === 'all' ? 'All' : f.replace('-', ' '), count: counts[f] }))}
          active={filter}
          onChange={setFilter}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-2.5">
          {filtered.map((s) => {
            const isSel = selectedId === s.id;
            const delayed = (s.delayMinutes ?? 0) > 0;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(isSel ? null : s.id)}
                className={`flex w-full items-center gap-4 rounded-[var(--r-md)] border bg-[var(--bg-surface)] px-4 py-3.5 text-left transition ${
                  isSel ? 'border-[var(--accent)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--r-sm)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                  <Package className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-bold text-[var(--text-primary)]">{s.reference}</p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {s.origin.city} → {s.destination.city}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <EtaBadge eta={s.deliveryEta ? formatDateTime(s.deliveryEta).split(',')[0] ?? null : null} delayed={delayed} />
                </div>
                <StatusPill kind="shipment" status={s.status} />
              </button>
            );
          })}
          {loaded && filtered.length === 0 && (
            <EmptyState title="No shipments" hint="No shipments match this filter." icon={<Package className="h-5 w-5" />} />
          )}
        </div>

        <div>
          {selected ? (
            <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-base font-bold text-[var(--text-primary)]">{selected.reference}</p>
                <StatusPill kind="shipment" status={selected.status} />
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2 text-[var(--text-secondary)]">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>Vehicle {selected.vehicleId ?? 'unassigned'}</span>
                </div>
                <div className="flex items-start gap-2 text-[var(--text-secondary)]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>
                    {selected.destination.street}, {selected.destination.city}, {selected.destination.state}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Route · {routeDistanceKm(selected.route).toFixed(1)} km</p>
              <ol className="mt-3 space-y-2.5 border-l border-[var(--border)] pl-4">
                {selected.route.map((p, i) => (
                  <li key={i} className="relative text-sm text-[var(--text-secondary)]">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                    {p.label ?? `${p.lat.toFixed(3)}, ${p.lng.toFixed(3)}`}
                  </li>
                ))}
              </ol>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Recent events</p>
              <ul className="mt-3 space-y-2">
                {[...selected.events].slice(-3).reverse().map((e) => (
                  <li key={e.id} className="rounded-[var(--r-xs)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)]">{e.summary}</span>
                    <span className="ml-1 text-[var(--text-muted)]">· {formatDateTime(e.at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState title="Select a shipment" hint="Choose a shipment to view its route and events." icon={<Package className="h-5 w-5" />} />
          )}
        </div>
      </div>
    </div>
  );
}
