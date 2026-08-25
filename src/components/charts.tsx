import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

/* ══════════════════════ BarChart (SVG-style divs · GSAP scaleY) ══════════════════════ */
export function BarChart({ data, height = 200 }: { data: BarDatum[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        gsap.set('.fa-bar', { scaleY: 1 });
        return;
      }
      gsap.fromTo(
        '.fa-bar',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.9,
          ease: 'power2.out',
          stagger: 0.05,
          transformOrigin: 'bottom',
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [data]);

  return (
    <div ref={ref} className="flex items-end gap-2" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
          <div className="relative flex w-full flex-1 items-end">
            <div
              className="fa-bar w-full rounded-t-[var(--r-xs)] transition-colors"
              style={{
                height: `${Math.max(4, (d.value / max) * 100)}%`,
                backgroundColor: d.highlight ? 'var(--status-active)' : 'var(--accent)',
              }}
            />
            <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 text-[11px] font-semibold text-[var(--text-secondary)] opacity-0 transition-opacity group-hover:opacity-100">
              {d.value}
            </span>
          </div>
          <span className="text-[11px] font-medium text-[var(--text-muted)]">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════ DonutChart ══════════════════════ */
export function DonutChart({
  value,
  size = 150,
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  label?: string;
  sublabel?: string;
}) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, value)) / 100);
  const ref = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { strokeDashoffset: c },
        { strokeDashoffset: offset, duration: 1.2, ease: 'power2.out' },
      );
    });
    return () => ctx.revert();
  }, [offset, c]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-secondary)" strokeWidth={stroke} />
        <circle
          ref={ref}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-[var(--text-primary)]">{label ?? `${value}%`}</span>
        {sublabel && <span className="text-[11px] text-[var(--text-muted)]">{sublabel}</span>}
      </div>
    </div>
  );
}

/* ══════════════════════ LinePath (sparkline) ══════════════════════ */
export function LinePath({
  values,
  width = 240,
  height = 60,
  color = 'var(--accent)',
}: {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = width / (values.length - 1 || 1);
  const pts = values.map((v, i) => `${i * step},${height - ((v - min) / range) * height}`).join(' ');
  const area = `0,${height} ${pts} ${width},${height}`;
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polygon points={area} fill={color} opacity={0.1} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
