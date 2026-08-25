import { useEffect, useRef, useState } from 'react';
import { useReducer } from 'react';

/* ── usePersistedReducer — shared pattern across all stores ─────── */
export function usePersistedReducer<S, A extends { type: string }>(
  reducer: (state: S, action: A) => S,
  key: string,
  initial: S,
): readonly [S, React.Dispatch<A>] {
  const [state, dispatch] = useReducer(reducer, initial, (init) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as S) : init;
    } catch {
      return init;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* quota — non-fatal */
    }
  }, [key, state]);

  // Cross-tab synchronisation — safe no-op for reducers that don't handle it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        dispatch({ type: 'REPLACE_FROM_STORAGE', payload: e.newValue } as unknown as A);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, dispatch]);

  return [state, dispatch] as const;
}

/* ── useLocalStorage ────────────────────────────────────────────── */
export function useLocalStorage<T>(key: string, initial: T): readonly [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* non-fatal */
    }
  }, [key, state]);
  return [state, setState] as const;
}

/* ── useCountUp — rAF eased counter (KPIs) ──────────────────────── */
export function useCountUp(target: number, durationMs = 1200, enabled = true): number {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const from = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(from + (target - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [target, durationMs, enabled]);

  return value;
}

/* ── useDebounce ────────────────────────────────────────────────── */
export function useDebounce<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

/* ── useMediaQuery ──────────────────────────────────────────────── */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = () => setMatches(mql.matches);
    handler();
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);
  return matches;
}
