import type {
  CustomerTrackingView,
  Driver,
  Geofence,
  OnTimeStat,
  OpsAlert,
  QuoteRequest,
  RoutePoint,
  Shipment,
  UtilizationRow,
  Vehicle,
} from '@/types';

import alertsData from '@/data/alerts.json';
import driversData from '@/data/drivers.json';
import geofencesData from '@/data/geofences.json';
import pingPaths from '@/data/pingPaths.json';
import reportsData from '@/data/reports.json';
import shipmentsData from '@/data/shipments.json';
import vehiclesData from '@/data/vehicles.json';

import { etaMinutes, haversineKm } from '@/lib/geo';

/* ════════════════════════════════════════════════════════════════════
   Single ENV swap point.
   VITE_API_URL=""  → bundled mock JSON (default demo mode)
   VITE_API_URL set → real REST endpoints, zero code changes
   ════════════════════════════════════════════════════════════════════ */

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

const MOCK: Record<string, unknown> = {
  '/vehicles': vehiclesData,
  '/drivers': driversData,
  '/shipments': shipmentsData,
  '/geofences': geofencesData,
  '/alerts': alertsData,
  '/reports': reportsData,
};

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function mockFetch<T>(path: string): Promise<T> {
  const data = MOCK[path];
  if (data === undefined) throw new Error(`No mock mapping for ${path}`);
  await delay(120);
  return data as T;
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) return mockFetch<T>(path);
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

/* ── Ping path data (consumed by FleetStore simulator) ──────────── */
export interface PingPathPoint {
  lat: number;
  lng: number;
  speedKmh: number;
}
export interface PingPath {
  id: string;
  points: PingPathPoint[];
}
export const pingPathData = pingPaths as unknown as PingPath[];

/* ── Vehicles ───────────────────────────────────────────────────── */
export const vehicleService = {
  async list(): Promise<Vehicle[]> {
    return request<Vehicle[]>('/vehicles');
  },
  async get(id: string): Promise<Vehicle | undefined> {
    const all = await request<Vehicle[]>('/vehicles');
    return all.find((v) => v.id === id);
  },
};

/* ── Drivers ────────────────────────────────────────────────────── */
export const driverService = {
  async list(): Promise<Driver[]> {
    return request<Driver[]>('/drivers');
  },
};

/* ── Shipments ──────────────────────────────────────────────────── */
export const shipmentService = {
  async list(): Promise<Shipment[]> {
    return request<Shipment[]>('/shipments');
  },
  async get(id: string): Promise<Shipment | undefined> {
    const all = await request<Shipment[]>('/shipments');
    return all.find((s) => s.id === id);
  },
};

/* ── Alerts ─────────────────────────────────────────────────────── */
export const alertService = {
  async list(): Promise<OpsAlert[]> {
    return request<OpsAlert[]>('/alerts');
  },
  async ack(id: string): Promise<void> {
    if (BASE) await request(`/alerts/${id}/ack`, { method: 'POST' });
    await delay(200);
  },
};

/* ── Geofences ──────────────────────────────────────────────────── */
export const geofenceService = {
  async list(): Promise<Geofence[]> {
    return request<Geofence[]>('/geofences');
  },
};

/* ── Reports ────────────────────────────────────────────────────── */
export const reportService = {
  async utilization(): Promise<UtilizationRow[]> {
    const data = await request<{ utilization: UtilizationRow[] }>('/reports');
    return data.utilization;
  },
  async onTime(window: '7d' | '30d'): Promise<OnTimeStat> {
    const data = await request<{ onTime: OnTimeStat[] }>('/reports');
    return data.onTime.find((o) => o.window === window) ?? data.onTime[0]!;
  },
};

/* ── Quote (mock — logs only) ───────────────────────────────────── */
export const quoteService = {
  async submit(_quote: QuoteRequest): Promise<void> {
    if (BASE) await request('/quote', { method: 'POST', body: JSON.stringify(_quote) });
    await delay(600);
  },
};

/* ── Public tracking (derived, customer-facing, no auth) ─────────── */
export const trackService = {
  async publicTrack(shipmentId: string): Promise<CustomerTrackingView | null> {
    const shipment = await shipmentService.get(shipmentId);
    if (!shipment) return null;

    const route = shipment.route;
    const dest: RoutePoint | undefined = route[route.length - 1];
    const last: RoutePoint | undefined = route.length > 1 ? route[route.length - 2] : route[0];

    const current = last ?? route[0] ?? null;
    const distanceToDestinationKm = dest && current ? haversineKm(current, dest) : 0;
    const eta = etaMinutes(distanceToDestinationKm, 55);

    return {
      reference: shipment.reference,
      status: shipment.status,
      destination: shipment.destination,
      currentLocation: current
        ? {
            vehicleId: shipment.vehicleId ?? 'tracked',
            lat: current.lat,
            lng: current.lng,
            headingDeg: dest ? Math.round((Math.atan2(dest.lng - current.lng, dest.lat - current.lat) * 180) / Math.PI) : 0,
            speedKmh: shipment.status === 'in-transit' || shipment.status === 'delayed' ? 56 : 0,
            at: new Date().toISOString(),
          }
        : null,
      distanceToDestinationKm,
      etaMinutes: shipment.status === 'delivered' ? 0 : Math.round(eta),
      delayMinutes: shipment.delayMinutes,
      events: shipment.events,
    };
  },
};
