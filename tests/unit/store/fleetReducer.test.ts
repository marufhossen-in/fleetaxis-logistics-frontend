import { describe, expect, it } from 'vitest';

import { fleetReducer } from '@/store/FleetStore';
import type { FleetState } from '@/store/FleetStore';

import type { Vehicle } from '@/types';

const base: FleetState = { vehicles: [], pings: {}, loaded: false };

const vehicle = (overrides: Partial<Vehicle> = {}): Vehicle => ({
  id: 'V-1',
  plate: 'FA-1041',
  makeModel: 'Freightliner Cascadia',
  driverId: null,
  status: 'idle',
  mileage: 0,
  maintenanceDueMiles: null,
  ...overrides,
});

describe('fleetReducer · SET_PING', () => {
  it('stores a ping keyed by vehicleId', () => {
    const next = fleetReducer(base, {
      type: 'SET_PING',
      ping: { vehicleId: 'V-1', lat: 41.8, lng: -87.6, headingDeg: 90, speedKmh: 55, at: '2026-01-01T00:00:00Z' },
    });
    expect(next.pings['V-1']?.lat).toBe(41.8);
    expect(next.pings['V-1']?.speedKmh).toBe(55);
  });

  it('overwrites a previous ping for the same vehicle', () => {
    const first = fleetReducer(base, {
      type: 'SET_PING',
      ping: { vehicleId: 'V-1', lat: 41.8, lng: -87.6, headingDeg: 0, speedKmh: 10, at: 't1' },
    });
    const second = fleetReducer(first, {
      type: 'SET_PING',
      ping: { vehicleId: 'V-1', lat: 41.9, lng: -87.5, headingDeg: 0, speedKmh: 60, at: 't2' },
    });
    expect(second.pings['V-1']?.lat).toBe(41.9);
    expect(Object.keys(second.pings)).toHaveLength(1);
  });

  it('does not mutate the previous state', () => {
    const next = fleetReducer(base, {
      type: 'SET_PING',
      ping: { vehicleId: 'V-1', lat: 41.8, lng: -87.6, headingDeg: 0, speedKmh: 0, at: 't' },
    });
    expect(base.pings['V-1']).toBeUndefined();
    expect(next).not.toBe(base);
  });
});

describe('fleetReducer · SET_VEHICLE_STATUS', () => {
  it('updates only the matching vehicle', () => {
    const state: FleetState = { vehicles: [vehicle({ id: 'V-1', status: 'idle' }), vehicle({ id: 'V-2', status: 'active' })], pings: {}, loaded: true };
    const next = fleetReducer(state, { type: 'SET_VEHICLE_STATUS', vehicleId: 'V-1', status: 'maintenance' });
    expect(next.vehicles[0]?.status).toBe('maintenance');
    expect(next.vehicles[1]?.status).toBe('active');
  });

  it('leaves the array unchanged when the id is unknown', () => {
    const state: FleetState = { vehicles: [vehicle({ id: 'V-1' })], pings: {}, loaded: true };
    const next = fleetReducer(state, { type: 'SET_VEHICLE_STATUS', vehicleId: 'V-999', status: 'offline' });
    expect(next.vehicles[0]?.status).toBe('idle');
  });
});

describe('fleetReducer · LOAD_VEHICLES', () => {
  it('replaces the vehicle list and marks loaded', () => {
    const next = fleetReducer(base, { type: 'LOAD_VEHICLES', vehicles: [vehicle(), vehicle({ id: 'V-2' })] });
    expect(next.loaded).toBe(true);
    expect(next.vehicles).toHaveLength(2);
  });
});

describe('fleetReducer · REPLACE_FROM_STORAGE', () => {
  it('hydrates from a serialized payload', () => {
    const payload = JSON.stringify({ vehicles: [vehicle({ id: 'V-9' })], pings: {}, loaded: true });
    const next = fleetReducer(base, { type: 'REPLACE_FROM_STORAGE', payload });
    expect(next.loaded).toBe(true);
    expect(next.vehicles[0]?.id).toBe('V-9');
  });

  it('returns the previous state on a malformed payload', () => {
    const next = fleetReducer({ vehicles: [vehicle()], pings: {}, loaded: true }, { type: 'REPLACE_FROM_STORAGE', payload: 'not-json' });
    expect(next.vehicles).toHaveLength(1);
  });
});
