import { describe, expect, it } from 'vitest';

import { bearingDeg, etaMinutes, haversineKm, milesFromKm, optimizeStops, routeDistanceKm } from '@/lib/geo';

describe('haversineKm', () => {
  it('returns 0 for identical coordinates', () => {
    expect(haversineKm({ lat: 41.88, lng: -87.64 }, { lat: 41.88, lng: -87.64 })).toBe(0);
  });

  it('computes ~111 km per degree of latitude', () => {
    const d = haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
    expect(d).toBeCloseTo(111.19, 1);
  });

  it('computes ~111 km per degree of longitude at the equator', () => {
    const d = haversineKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 });
    expect(d).toBeCloseTo(111.19, 1);
  });

  it('is symmetric', () => {
    const a = { lat: 41.88, lng: -87.64 };
    const b = { lat: 41.79, lng: -87.74 };
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 6);
  });
});

describe('routeDistanceKm', () => {
  it('returns 0 for fewer than two points', () => {
    expect(routeDistanceKm([])).toBe(0);
    expect(routeDistanceKm([{ lat: 1, lng: 1 }])).toBe(0);
  });

  it('sums the distance of consecutive segments', () => {
    const pts = [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 1 },
      { lat: 1, lng: 1 },
    ];
    const total = routeDistanceKm(pts);
    expect(total).toBeCloseTo(2 * 111.19, 0);
  });
});

describe('etaMinutes', () => {
  it('converts distance and speed into minutes', () => {
    expect(etaMinutes(100, 50)).toBe(120);
    expect(etaMinutes(55, 55)).toBe(60);
  });

  it('returns 0 for a non-positive speed', () => {
    expect(etaMinutes(100, 0)).toBe(0);
    expect(etaMinutes(100, -5)).toBe(0);
  });
});

describe('optimizeStops', () => {
  const depot = { lat: 0, lng: 0, label: 'depot' };
  const a = { lat: 10, lng: 0, label: 'a' };
  const b = { lat: 0, lng: 10, label: 'b' };
  const c = { lat: 10, lng: 10, label: 'c' };

  it('keeps the depot (first point) fixed', () => {
    const out = optimizeStops([depot, c, a, b]);
    expect(out[0]?.label).toBe('depot');
  });

  it('returns an identical-length permutation of the input', () => {
    const input = [depot, c, a, b];
    const out = optimizeStops(input);
    expect(out).toHaveLength(input.length);
    expect([...out].map((p) => p.label).sort()).toEqual(
      input.map((p) => p.label).sort(),
    );
  });

  it('does not mutate the input array', () => {
    const input = [depot, c, a, b];
    const snapshot = input.map((p) => p.label);
    optimizeStops(input);
    expect(input.map((p) => p.label)).toEqual(snapshot);
  });

  it('never increases total distance vs the original ordering', () => {
    const original = [depot, c, a, b];
    const optimized = optimizeStops(original);
    expect(routeDistanceKm(optimized)).toBeLessThanOrEqual(routeDistanceKm(original));
  });

  it('returns a copy for two or fewer points', () => {
    const input = [depot, a];
    const out = optimizeStops(input);
    expect(out.map((p) => p.label)).toEqual(['depot', 'a']);
    expect(out).not.toBe(input);
  });
});

describe('bearingDeg', () => {
  it('is always within [0, 360)', () => {
    const b = bearingDeg({ lat: 41.8, lng: -87.6 }, { lat: 41.7, lng: -87.5 });
    expect(b).toBeGreaterThanOrEqual(0);
    expect(b).toBeLessThan(360);
  });

  it('reports ~0 for due north', () => {
    expect(bearingDeg({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(0, 5);
  });

  it('reports ~90 for due east', () => {
    expect(bearingDeg({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(90, 5);
  });
});

describe('milesFromKm', () => {
  it('converts kilometres to miles', () => {
    expect(milesFromKm(1)).toBeCloseTo(0.6214, 3);
    expect(milesFromKm(10)).toBeCloseTo(6.2137, 3);
  });
});
