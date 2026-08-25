import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ══════════════════════ Reveal (GSAP scroll-in) ══════════════════════ */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          delay,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      );
    });
    return () => ctx.revert();
  }, [delay, y]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
import { ArrowDownRight, ArrowUpRight, ImagePlus, MonitorSmartphone, Moon, Sun, Trash2, Upload } from 'lucide-react';

import { cn } from '@/utils/cn';
import { Tooltip } from '@/components/ui';
import { useCountUp } from '@/store/hooks';
import { useUI } from '@/store/providers';
import type { FleetKpi, TrustLogo } from '@/types';
import { formatNumber } from '@/lib/format';

import logoUrl from '@/assets/images/fleetaxis-logo.jpg';

/* ══════════════════════ Logo ══════════════════════
   Public pages → / (tooltip "← Back")
   Dashboard   → first click to dashboard root, then / (tooltip "⌂ Home") */
export function Logo({ size = 34, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dispatch') || location.pathname.startsWith('/driver');
  const root = location.pathname.startsWith('/driver') ? '/driver' : '/dispatch';

  const handleClick = () => {
    if (isDashboard) {
      navigate(location.pathname === root ? '/' : root);
    } else {
      navigate('/');
    }
  };

  return (
    <Tooltip label={isDashboard ? '⌂ Home' : '← Back'}>
      <button
        onClick={handleClick}
        className="logo-press flex items-center gap-2.5 rounded-[var(--r-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        aria-label="FleetAxis home"
      >
        <img
          src={logoUrl}
          alt="FleetAxis logo"
          width={size}
          height={size}
          loading="eager"
          decoding="async"
          className="rounded-[var(--r-sm)]"
          style={{ width: size, height: size }}
        />
        {withWordmark && (
          <span className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
            Fleet<span className="text-[var(--accent)]">Axis</span>
          </span>
        )}
      </button>
    </Tooltip>
  );
}

/* ══════════════════════ ThemeToggle ══════════════════════
   CRITICAL: overflow-hidden container · translateX indicator ONLY */
const THEME_OPTS = [
  { value: 'light' as const, Icon: Sun, label: 'Light' },
  { value: 'system' as const, Icon: MonitorSmartphone, label: 'System' },
  { value: 'dark' as const, Icon: Moon, label: 'Dark' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useUI();
  const idx = Math.max(0, THEME_OPTS.findIndex((o) => o.value === theme));

  return (
    <div
      role="group"
      aria-label="Theme"
      className="relative inline-flex h-9 items-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] p-1"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1 left-1 top-1 w-10 rounded-full bg-[var(--accent)] transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${idx * 40}px)` }}
      />
      {THEME_OPTS.map(({ value, Icon, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-label={label}
          aria-pressed={theme === value}
          className={cn(
            'relative z-10 flex h-7 w-10 items-center justify-center rounded-full transition-colors',
            theme === value ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </button>
      ))}
    </div>
  );
}

/* ══════════════════════ PageHeader ══════════════════════ */
export function PageHeader({
  title,
  subtitle,
  actions,
  breadcrumb,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {breadcrumb && <div className="mb-2">{breadcrumb}</div>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] md:text-[28px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/* ══════════════════════ StatCard ══════════════════════ */
export function StatCard({
  label,
  value,
  icon,
  delta,
  hint,
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  delta?: number | null;
  hint?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 transition hover:border-[var(--border-strong)]">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)] bg-[var(--accent-soft)] text-[var(--accent)]">
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">{value}</span>
        {delta !== undefined && delta !== null && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-semibold',
              up ? 'text-[var(--success)]' : 'text-[var(--error)]',
            )}
          >
            {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

/* ══════════════════════ KpiCard (count-up) ══════════════════════ */
export function KpiCard({ kpi }: { kpi: FleetKpi }) {
  const animated = useCountUp(kpi.value, 1500);
  const display =
    kpi.format === 'pct' ? `${animated.toFixed(1)}%` : formatNumber(Math.round(animated));
  const up = (kpi.deltaPct ?? 0) >= 0;

  return (
    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
      <p className="text-sm font-medium text-[var(--text-secondary)]">{kpi.label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
        {display}
      </p>
      {kpi.deltaPct !== null && (
        <p
          className={cn(
            'mt-2 inline-flex items-center gap-1 text-xs font-semibold',
            up ? 'text-[var(--success)]' : 'text-[var(--error)]',
          )}
        >
          {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {Math.abs(kpi.deltaPct)}% vs last period
        </p>
      )}
    </div>
  );
}

/* ══════════════════════ LogoRow (marquee) ══════════════════════ */
export function LogoRow({ logos }: { logos: TrustLogo[] }) {
  const doubled = [...logos, ...logos];
  return (
    <div className="marquee-pause relative overflow-hidden">
      <div className="flex w-max animate-marquee items-center gap-12">
        {doubled.map((l, i) => (
          <span
            key={`${l.id}-${i}`}
            className="whitespace-nowrap text-base font-semibold tracking-tight text-[var(--text-muted)]"
          >
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════ ImageUploader ══════════════════════ */
export function ImageUploader({
  currentUrl,
  onUpload,
  onRemove,
  accept = 'image/png,image/jpeg,image/webp',
  maxSizeMb = 4,
}: {
  currentUrl: string | null;
  onUpload: (file: File) => Promise<string>;
  onRemove: () => void;
  accept?: string;
  maxSizeMb?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    if (file.size > maxSizeMb * 1024 * 1024) {
      setErr(`File exceeds ${maxSizeMb} MB limit.`);
      return;
    }
    setBusy(true);
    try {
      const url = await onUpload(file);
      setPreview(url);
    } catch {
      setErr('Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)]">
        {preview ? (
          <img src={preview} alt="Avatar preview" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus className="h-7 w-7 text-[var(--text-muted)]" />
        )}
      </div>
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-secondary)] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {busy ? 'Uploading…' : 'Upload image'}
          </button>
          {preview && (
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                onRemove();
              }}
              className="inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] px-3 text-[13px] font-semibold text-[var(--error)] transition hover:bg-[var(--bg-secondary)]"
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
        {err && <p className="text-xs text-[var(--error)]">{err}</p>}
        <p className="text-xs text-[var(--text-muted)]">PNG, JPG or WebP · max {maxSizeMb} MB</p>
      </div>
    </div>
  );
}
