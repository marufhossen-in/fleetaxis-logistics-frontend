import { useMemo, useState } from 'react';
import { Fuel, Navigation, Route as RouteIcon, Zap } from 'lucide-react';

import { ProGate, PlanBadge } from '@/components/plan';
import { PageHeader, StatCard, Reveal } from '@/components/shared';
import { Button } from '@/components/ui';
import { OPTIMIZE_STOPS } from '@/data/driverData';
import { optimizeStops, routeDistanceKm } from '@/lib/geo';
import type { RoutePoint } from '@/types';

const W = 420;
const H = 280;
const PAD = 34;

function bounds(points: RoutePoint[]) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  return {
    minLat: Math.min(...lats) - 0.01,
    maxLat: Math.max(...lats) + 0.01,
    minLng: Math.min(...lngs) - 0.01,
    maxLng: Math.max(...lngs) + 0.01,
  };
}

function project(p: RoutePoint, b: ReturnType<typeof bounds>) {
  const x = PAD + ((p.lng - b.minLng) / (b.maxLng - b.minLng)) * (W - PAD * 2);
  const y = PAD + ((b.maxLat - p.lat) / (b.maxLat - b.minLat)) * (H - PAD * 2);
  return { x, y };
}

function Content() {
  const stops: RoutePoint[] = useMemo(
    () => OPTIMIZE_STOPS.map((s) => ({ lat: s.lat, lng: s.lng, label: s.label })),
    [],
  );
  const optimizedStops = useMemo(() => optimizeStops(stops), [stops]);
  const [optimized, setOptimized] = useState(false);

  const order = optimized ? optimizedStops : stops;
  const beforeKm = routeDistanceKm(stops);
  const afterKm = routeDistanceKm(optimizedStops);
  const currentKm = optimized ? afterKm : beforeKm;
  const savedKm = beforeKm - afterKm;
  const savedPct = Math.round((savedKm / beforeKm) * 100);
  const fuelSaved = (savedKm / 7.1).toFixed(1);
  const timeSaved = Math.round((savedKm / 55) * 60);

  const b = bounds(stops);
  const pts = order.map((p) => project(p, b));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div>
      <PageHeader
        title="Route optimizer"
        subtitle="Greedy nearest-neighbor sequencing with transparent km savings."
        actions={<PlanBadge />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Original distance" value={`${beforeKm.toFixed(1)} km`} icon={<RouteIcon className="h-5 w-5" />} />
        <StatCard label="Optimized distance" value={`${afterKm.toFixed(1)} km`} icon={<Navigation className="h-5 w-5" />} />
        <StatCard label="Distance saved" value={`${savedPct}%`} icon={<Zap className="h-5 w-5" />} hint={`${savedKm.toFixed(1)} km`} />
        <StatCard label="Est. fuel saved" value={`${fuelSaved} gal`} icon={<Fuel className="h-5 w-5" />} hint={`${timeSaved} min faster`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Reveal key={optimized ? 'after' : 'before'} className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
            <path
              d={pathD}
              fill="none"
              stroke={optimized ? 'var(--status-active)' : 'var(--text-muted)'}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.8}
            />
            {pts.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={i === 0 ? 8 : 6} fill={i === 0 ? 'var(--accent)' : optimized ? 'var(--status-active)' : 'var(--bg-surface)'} stroke={optimized ? 'var(--status-active)' : 'var(--border-strong)'} strokeWidth={2} />
                <text x={p.x + 11} y={p.y + 4} className="fill-[var(--text-secondary)]" style={{ fontSize: 11, fontWeight: 600 }}>
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
        </Reveal>

        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Stop sequence</p>
            <span className="font-mono text-sm font-bold text-[var(--accent)]">{currentKm.toFixed(1)} km</span>
          </div>
          <ol className="mt-3 space-y-2">
            {order.map((s, i) => (
              <li key={`${s.label}-${i}`} className="flex items-center gap-3 rounded-[var(--r-sm)] bg-[var(--bg-secondary)] px-3 py-2">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${i === 0 ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'}`}>
                  {i + 1}
                </span>
                <span className="text-sm text-[var(--text-primary)]">{s.label}</span>
              </li>
            ))}
          </ol>
          <Button className="mt-4 w-full" variant={optimized ? 'outline' : 'primary'} onClick={() => setOptimized((o) => !o)}>
            {optimized ? 'Reset to original' : 'Optimize route'}
          </Button>
          {optimized && (
            <div className="mt-3 rounded-[var(--r-sm)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-3 py-2 text-center text-sm font-semibold text-[var(--success)]">
              Saved {savedKm.toFixed(1)} km · {savedPct}% shorter
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OptimizePage() {
  return (
    <ProGate feature="Route Optimizer" icon={<RouteIcon className="h-7 w-7" />}>
      <Content />
    </ProGate>
  );
}
