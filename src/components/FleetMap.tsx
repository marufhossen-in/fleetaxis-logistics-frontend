import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';

import { VEHICLE_STATUS_META } from '@/components/ui';
import type { Coordinates, Geofence, GpsPing, Vehicle } from '@/types';

/* Map bounds (matches src/data coordinates) */
const MIN_LAT = 41.75;
const MAX_LAT = 41.92;
const MIN_LNG = -87.78;
const MAX_LNG = -87.54;
const W = 1000;
const H = 620;
const PAD = 36;

const PX_PER_DEG_X = (W - PAD * 2) / (MAX_LNG - MIN_LNG);
const PX_PER_DEG_Y = (H - PAD * 2) / (MAX_LAT - MIN_LAT);

function project(lat: number, lng: number): { x: number; y: number } {
  const x = PAD + (lng - MIN_LNG) * PX_PER_DEG_X;
  const y = PAD + (MAX_LAT - lat) * PX_PER_DEG_Y;
  return { x, y };
}

function geofenceRadiusPx(radiusM: number): number {
  const deg = radiusM / 111000;
  return deg * ((PX_PER_DEG_X + PX_PER_DEG_Y) / 2);
}

const ROADS: Coordinates[][] = [
  [
    { lat: 41.78, lng: -87.78 },
    { lat: 41.86, lng: -87.55 },
  ],
  [
    { lat: 41.92, lng: -87.66 },
    { lat: 41.75, lng: -87.7 },
  ],
  [
    { lat: 41.84, lng: -87.78 },
    { lat: 41.84, lng: -87.52 },
  ],
];

interface MarkerProps {
  vehicle: Vehicle;
  ping: GpsPing;
  selected: boolean;
  reduced: boolean;
  onSelect?: (id: string) => void;
}

function VehicleMarker({ vehicle, ping, selected, reduced, onSelect }: MarkerProps) {
  const gRef = useRef<SVGGElement>(null);
  const cur = useRef(project(ping.lat, ping.lng));
  const meta = VEHICLE_STATUS_META[vehicle.status];
  const size = selected ? 9 : 7;

  useEffect(() => {
    if (gRef.current) gsap.set(gRef.current, { x: cur.current.x, y: cur.current.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const target = project(ping.lat, ping.lng);
    if (reduced || !gRef.current) {
      gsap.set(gRef.current, { x: target.x, y: target.y });
      cur.current = target;
      return;
    }
    const tween = gsap.to(gRef.current, {
      x: target.x,
      y: target.y,
      duration: 2.8,
      ease: 'none',
      onComplete: () => {
        cur.current = target;
      },
    });
    return () => {
      tween.kill();
    };
  }, [ping.lat, ping.lng, reduced]);

  return (
    <g
      ref={gRef}
      onClick={() => onSelect?.(vehicle.id)}
      style={{ cursor: 'pointer' }}
      className="fa-marker"
    >
      {ping.speedKmh > 0 && !reduced && (
        <circle
          r={size + 5}
          fill={meta.color}
          opacity={0.25}
          className="ping-ring"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      )}
      {selected && <circle r={size + 7} fill="none" stroke={meta.color} strokeWidth={2} opacity={0.5} />}
      <circle r={size} fill={meta.color} stroke="var(--bg-surface)" strokeWidth={2.5} />
    </g>
  );
}

export interface FleetMapProps {
  vehicles: Vehicle[];
  pings: Record<string, GpsPing>;
  geofences?: Geofence[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  showLegend?: boolean;
  className?: string;
}

export function FleetMap({
  vehicles,
  pings,
  geofences = [],
  selectedId = null,
  onSelect,
  showLegend = true,
  className,
}: FleetMapProps) {
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const markers = useMemo(
    () => vehicles.filter((v) => pings[v.id]),
    [vehicles, pings],
  );

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-secondary)]">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <pattern id="fa-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="var(--border)" strokeWidth="1" opacity="0.5" />
            </pattern>
          </defs>
          <rect x="0" y="0" width={W} height={H} fill="url(#fa-grid)" />

          {/* decorative road network */}
          {ROADS.map((road, i) => {
            const pts = road.map((p) => project(p.lat, p.lng));
            const d = pts.map((p, j) => `${j === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth={i === 2 ? 7 : 5}
                strokeLinecap="round"
                opacity={0.6}
              />
            );
          })}

          {/* geofences */}
          {geofences.map((gf) => {
            const c = project(gf.center.lat, gf.center.lng);
            const r = geofenceRadiusPx(gf.radiusM);
            const isDepot = gf.kind === 'depot';
            return (
              <g key={gf.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={r}
                  fill="var(--geofence-fill)"
                  stroke={isDepot ? 'var(--accent)' : 'var(--geofence-line)'}
                  strokeWidth={1.5}
                  strokeDasharray={isDepot ? '0' : '6 5'}
                />
                <text
                  x={c.x}
                  y={c.y - r - 6}
                  textAnchor="middle"
                  className="fill-[var(--text-muted)]"
                  style={{ fontSize: 13, fontWeight: 600 }}
                >
                  {gf.name}
                </text>
              </g>
            );
          })}

          {/* route line for selected vehicle (origin→dest hint) */}
          {selectedId &&
            (() => {
              const v = vehicles.find((x) => x.id === selectedId);
              const p = v ? pings[selectedId] : undefined;
              if (!p) return null;
              const c = project(p.lat, p.lng);
              return (
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={26}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1.5}
                  strokeDasharray="3 4"
                  opacity={0.6}
                />
              );
            })()}

          {markers.map((v) => (
            <VehicleMarker
              key={v.id}
              vehicle={v}
              ping={pings[v.id]!}
              selected={selectedId === v.id}
              reduced={reduced}
              onSelect={onSelect}
            />
          ))}
        </svg>

        {showLegend && (
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)]/90 px-3 py-2 backdrop-blur">
            {(['active', 'idle', 'maintenance', 'offline'] as const).map((s) => (
              <span key={s} className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: VEHICLE_STATUS_META[s].color }} />
                {VEHICLE_STATUS_META[s].label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
