import type { Coordinates, RoutePoint } from '@/types';

/* Pure geo functions — zero fetch, no side effects. */

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number): number => (deg * Math.PI) / 180;

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function routeDistanceKm(points: Coordinates[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += haversineKm(points[i - 1]!, points[i]!);
  }
  return total;
}

export function etaMinutes(distanceKm: number, avgSpeedKmh: number): number {
  if (avgSpeedKmh <= 0) return 0;
  return (distanceKm / avgSpeedKmh) * 60;
}

/** Greedy nearest-neighbour route optimiser. Depot (first point) stays fixed. */
export function optimizeStops(points: RoutePoint[]): RoutePoint[] {
  if (points.length <= 2) return [...points];
  const start = points[0]!;
  const remaining = points.slice(1);
  const ordered: RoutePoint[] = [];
  let current: Coordinates = { lat: start.lat, lng: start.lng };

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const d = haversineKm(current, remaining[i]!);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const next = remaining.splice(bestIdx, 1)[0]!;
    ordered.push(next);
    current = { lat: next.lat, lng: next.lng };
  }
  return [start, ...ordered];
}

export function bearingDeg(from: Coordinates, to: Coordinates): number {
  const dLng = toRad(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(toRad(to.lat));
  const x =
    Math.cos(toRad(from.lat)) * Math.sin(toRad(to.lat)) -
    Math.sin(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.cos(dLng);
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

export function milesFromKm(km: number): number {
  return km * 0.621371;
}
