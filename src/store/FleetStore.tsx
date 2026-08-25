import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import type { ReactNode } from 'react';

import { pingPathData, vehicleService } from '@/lib/api';
import type { GpsPing, Vehicle, VehicleStatus } from '@/types';

/* ════════════════════════════════════════════════════════════════════
   FleetStore — vehicles + live pings + mock ping simulator.
   Client telemetry channel maps to the identical SET_PING action.
   ════════════════════════════════════════════════════════════════════ */

export interface FleetState {
  vehicles: Vehicle[];
  pings: Record<string, GpsPing>;
  loaded: boolean;
}

export type FleetAction =
  | { type: 'LOAD_VEHICLES'; vehicles: Vehicle[] }
  | { type: 'SET_PING'; ping: GpsPing }
  | { type: 'SET_VEHICLE_STATUS'; vehicleId: string; status: VehicleStatus }
  | { type: 'SELECT'; id: string | null };

const initialPings: Record<string, GpsPing> = {};
for (const path of pingPathData) {
  const first = path.points[0];
  if (first) {
    initialPings[path.id] = {
      vehicleId: path.id,
      lat: first.lat,
      lng: first.lng,
      headingDeg: 0,
      speedKmh: first.speedKmh,
      at: new Date().toISOString(),
    };
  }
}

export function fleetReducer(state: FleetState, action: FleetAction): FleetState {
  switch (action.type) {
    case 'LOAD_VEHICLES':
      return { ...state, vehicles: action.vehicles, loaded: true };
    case 'SET_PING':
      return { ...state, pings: { ...state.pings, [action.ping.vehicleId]: action.ping } };
    case 'SET_VEHICLE_STATUS':
      return {
        ...state,
        vehicles: state.vehicles.map((v) =>
          v.id === action.vehicleId ? { ...v, status: action.status } : v,
        ),
      };
    case 'SELECT':
      return { ...state };
    default:
      return state;
  }
}

interface FleetContextValue {
  vehicles: Vehicle[];
  pings: Record<string, GpsPing>;
  loaded: boolean;
  selectedId: string | null;
  select: (id: string | null) => void;
  setStatus: (id: string, status: VehicleStatus) => void;
  dispatch: React.Dispatch<FleetAction>;
}

const FleetContext = createContext<FleetContextValue | null>(null);

function buildInitial(): FleetState {
  return { vehicles: [], pings: initialPings, loaded: false };
}

export function FleetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(fleetReducer, undefined, buildInitial);
  const selectedRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    vehicleService.list().then((vehicles) => {
      if (active) dispatch({ type: 'LOAD_VEHICLES', vehicles });
    });
    return () => {
      active = false;
    };
  }, []);

  runPingSimulator(state.loaded, dispatch);

  const select = useCallback((id: string | null) => {
    selectedRef.current = id;
  }, []);
  const setStatus = useCallback(
    (id: string, status: VehicleStatus) => dispatch({ type: 'SET_VEHICLE_STATUS', vehicleId: id, status }),
    [],
  );

  const value = useMemo<FleetContextValue>(
    () => ({
      vehicles: state.vehicles,
      pings: state.pings,
      loaded: state.loaded,
      selectedId: selectedRef.current,
      select,
      setStatus,
      dispatch,
    }),
    [state, select, setStatus],
  );

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>;
}

export function useFleet(): FleetContextValue {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error('useFleet must be used within FleetProvider');
  return ctx;
}

/* ── Mock ping simulator — dispatches SET_PING every 3s ────────────
   Swapping to a live telemetry socket only changes this one hook. */
function runPingSimulator(enabled: boolean, dispatch: React.Dispatch<FleetAction>) {
  const idxRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      for (const path of pingPathData) {
        if (path.points.length === 0) continue;
        const cur = idxRef.current[path.id] ?? 0;
        const nextIdx = (cur + 1) % path.points.length;
        idxRef.current[path.id] = nextIdx;
        const from = path.points[cur]!;
        const to = path.points[nextIdx]!;
        const heading =
          to.lat === from.lat && to.lng === from.lng
            ? 0
            : Math.round(
                (((Math.atan2(to.lng - from.lng, to.lat - from.lat) * 180) / Math.PI) + 360) % 360,
              );
        dispatch({
          type: 'SET_PING',
          ping: {
            vehicleId: path.id,
            lat: to.lat,
            lng: to.lng,
            headingDeg: heading,
            speedKmh: to.speedKmh,
            at: new Date().toISOString(),
          },
        });
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [enabled, dispatch]);
}

/**
 * Public hook for external/live telemetry: dispatch the same SET_PING action
 * the internal simulator uses — one import swap, no UI rework.
 * Must be used within a FleetProvider.
 */
export function useMockPingSimulator(enabled: boolean): void {
  const { dispatch } = useFleet();
  runPingSimulator(enabled, dispatch);
}
