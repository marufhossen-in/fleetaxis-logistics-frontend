import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { FleetProvider } from '@/store/FleetStore';
import { SubscriptionProvider } from '@/store/SubscriptionStore';
import { useMediaQuery, usePersistedReducer } from '@/store/hooks';
import { alertService, shipmentService } from '@/lib/api';
import type {
  DeliveryEvent,
  OpsAlert,
  SessionUser,
  Shipment,
  ShipmentStatus,
  UserRole,
} from '@/types';

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ════════════════════════════════════════════════════════════════════
   UI STORE — theme (no flash) + toast queue
   ════════════════════════════════════════════════════════════════════ */
export type ThemeMode = 'light' | 'dark' | 'system';
export type ToastTone = 'success' | 'error' | 'info' | 'warning';
export interface Toast {
  id: string;
  tone: ToastTone;
  message: string;
}

type ThemeAction = { type: 'SET'; theme: ThemeMode };
const themeReducer = (_s: ThemeMode, a: ThemeAction) => (a.type === 'SET' ? a.theme : _s);

interface UIContextValue {
  theme: ThemeMode;
  resolved: 'light' | 'dark';
  setTheme: (t: ThemeMode) => void;
  toasts: Toast[];
  addToast: (tone: ToastTone, message: string) => void;
  removeToast: (id: string) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [theme, dispatchTheme] = usePersistedReducer<ThemeMode, ThemeAction>(
    themeReducer,
    'fleetaxis.theme',
    'system',
  );
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolved: 'light' | 'dark' = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;

  const [toasts, setToasts] = useState<Toast[]>([]);
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const addToast = useCallback(
    (tone: ToastTone, message: string) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, tone, message }]);
      window.setTimeout(() => removeToast(id), 4200);
    },
    [removeToast],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  const value = useMemo<UIContextValue>(
    () => ({ theme, resolved, setTheme: (t) => dispatchTheme({ type: 'SET', theme: t }), toasts, addToast, removeToast }),
    [theme, resolved, toasts, addToast, removeToast],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}

/* ════════════════════════════════════════════════════════════════════
   AUTH STORE — persisted to flt.session
   ════════════════════════════════════════════════════════════════════ */
type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'error';
interface AuthState {
  user: SessionUser | null;
  status: AuthStatus;
  error: string | null;
}
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; user: SessionUser }
  | { type: 'LOGIN_ERROR'; error: string }
  | { type: 'LOGOUT' };

function readSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem('flt.session');
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, status: 'loading', error: null };
    case 'LOGIN_SUCCESS':
      return { user: action.user, status: 'authenticated', error: null };
    case 'LOGIN_ERROR':
      return { ...state, status: 'error', error: action.error };
    case 'LOGOUT':
      return { user: null, status: 'idle', error: null };
    default:
      return state;
  }
}

interface AuthContextValue extends AuthState {
  login: (email: string, role: UserRole) => Promise<SessionUser>;
  signup: (name: string, email: string, role: UserRole) => Promise<SessionUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const nameFromEmail = (email: string): string => {
  const handle = email.split('@')[0] ?? 'Operator';
  return handle
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialUser = readSession();
  const [state, dispatch] = useReducer(authReducer, {
    user: initialUser,
    status: initialUser ? 'authenticated' : 'idle',
    error: null,
  });

  useEffect(() => {
    try {
      if (state.user) localStorage.setItem('flt.session', JSON.stringify(state.user));
      else localStorage.removeItem('flt.session');
    } catch {
      /* non-fatal */
    }
  }, [state.user]);

  const login = useCallback(async (email: string, role: UserRole) => {
    dispatch({ type: 'LOGIN_START' });
    await delay(650);
    const user: SessionUser = {
      id: `U-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name: nameFromEmail(email),
      email,
      role,
      company: 'FleetAxis Logistics',
    };
    dispatch({ type: 'LOGIN_SUCCESS', user });
    return user;
  }, []);

  const signup = useCallback(async (name: string, email: string, role: UserRole) => {
    dispatch({ type: 'LOGIN_START' });
    await delay(700);
    const user: SessionUser = {
      id: `U-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name,
      email,
      role,
      company: 'FleetAxis Logistics',
    };
    dispatch({ type: 'LOGIN_SUCCESS', user });
    return user;
  }, []);

  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, signup, logout }),
    [state, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/* ════════════════════════════════════════════════════════════════════
   SHIPMENT STORE
   ════════════════════════════════════════════════════════════════════ */
interface ShipmentState {
  shipments: Shipment[];
  loaded: boolean;
}
type ShipmentAction =
  | { type: 'LOAD'; shipments: Shipment[] }
  | { type: 'UPDATE_STATUS'; id: string; status: ShipmentStatus }
  | { type: 'ADD_EVENT'; id: string; event: DeliveryEvent };

function shipmentReducer(state: ShipmentState, action: ShipmentAction): ShipmentState {
  switch (action.type) {
    case 'LOAD':
      return { shipments: action.shipments, loaded: true };
    case 'UPDATE_STATUS':
      return {
        ...state,
        shipments: state.shipments.map((s) =>
          s.id === action.id ? { ...s, status: action.status } : s,
        ),
      };
    case 'ADD_EVENT':
      return {
        ...state,
        shipments: state.shipments.map((s) =>
          s.id === action.id ? { ...s, events: [...s.events, action.event] } : s,
        ),
      };
    default:
      return state;
  }
}

interface ShipmentContextValue extends ShipmentState {
  updateStatus: (id: string, status: ShipmentStatus, event?: DeliveryEvent) => void;
}

const ShipmentContext = createContext<ShipmentContextValue | null>(null);

export function ShipmentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shipmentReducer, { shipments: [], loaded: false });

  useEffect(() => {
    let active = true;
    shipmentService.list().then((shipments) => {
      if (active) dispatch({ type: 'LOAD', shipments });
    });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = useCallback((id: string, status: ShipmentStatus, event?: DeliveryEvent) => {
    dispatch({ type: 'UPDATE_STATUS', id, status });
    if (event) dispatch({ type: 'ADD_EVENT', id, event });
  }, []);

  const value = useMemo<ShipmentContextValue>(
    () => ({ ...state, updateStatus }),
    [state, updateStatus],
  );

  return <ShipmentContext.Provider value={value}>{children}</ShipmentContext.Provider>;
}

export function useShipments(): ShipmentContextValue {
  const ctx = useContext(ShipmentContext);
  if (!ctx) throw new Error('useShipments must be used within ShipmentProvider');
  return ctx;
}

/* ════════════════════════════════════════════════════════════════════
   ALERT STORE
   ════════════════════════════════════════════════════════════════════ */
interface AlertState {
  alerts: OpsAlert[];
  loaded: boolean;
}
type AlertAction =
  | { type: 'LOAD'; alerts: OpsAlert[] }
  | { type: 'ACK'; id: string }
  | { type: 'ACK_ALL' };

function alertReducer(state: AlertState, action: AlertAction): AlertState {
  switch (action.type) {
    case 'LOAD':
      return { alerts: action.alerts, loaded: true };
    case 'ACK':
      return {
        ...state,
        alerts: state.alerts.map((a) => (a.id === action.id ? { ...a, acked: true } : a)),
      };
    case 'ACK_ALL':
      return { ...state, alerts: state.alerts.map((a) => ({ ...a, acked: true })) };
    default:
      return state;
  }
}

interface AlertContextValue extends AlertState {
  ack: (id: string) => Promise<void>;
  ackAll: () => Promise<void>;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(alertReducer, { alerts: [], loaded: false });

  useEffect(() => {
    let active = true;
    alertService.list().then((alerts) => {
      if (active) dispatch({ type: 'LOAD', alerts });
    });
    return () => {
      active = false;
    };
  }, []);

  const ack = useCallback(async (id: string) => {
    await alertService.ack(id);
    dispatch({ type: 'ACK', id });
  }, []);
  const ackAll = useCallback(async () => {
    await delay(250);
    dispatch({ type: 'ACK_ALL' });
  }, []);

  const value = useMemo<AlertContextValue>(
    () => ({ ...state, ack, ackAll }),
    [state, ack, ackAll],
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
}

export function useAlerts(): AlertContextValue {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error('useAlerts must be used within AlertProvider');
  return ctx;
}

/* ════════════════════════════════════════════════════════════════════
   ROOT PROVIDER TREE
   ════════════════════════════════════════════════════════════════════ */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <UIProvider>
      <SubscriptionProvider>
        <AuthProvider>
          <FleetProvider>
            <ShipmentProvider>
              <AlertProvider>{children}</AlertProvider>
            </ShipmentProvider>
          </FleetProvider>
        </AuthProvider>
      </SubscriptionProvider>
    </UIProvider>
  );
}
