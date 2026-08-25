import {
  forwardRef,
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, Loader2, Search, X, AlertTriangle } from 'lucide-react';

import { cn } from '@/utils/cn';
import type { ShipmentStatus, VehicleStatus } from '@/types';

/* ── soft background helper using tokens (no hardcoded hex) ─────── */
const soft = (v: string) => `color-mix(in srgb, ${v} 16%, transparent)`;

/* ══════════════════════ Button ══════════════════════ */
type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const BTN_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]',
  outline:
    'border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
  ghost:
    'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
  danger: 'bg-[var(--error)] text-white hover:opacity-90',
};
const BTN_SIZE: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-[13px]',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[var(--r-sm)] font-semibold transition-all active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
        BTN_VARIANT[variant],
        BTN_SIZE[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});

/* ══════════════════════ Input ══════════════════════ */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label?: string;
  error?: string | null;
  hint?: string;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'h-11 w-full rounded-[var(--r-xs)] border bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]',
          error ? 'border-[var(--error)]' : 'border-[var(--border)]',
          className,
        )}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-[var(--error)]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label?: string;
  error?: string | null;
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, id, className, ...rest },
  ref,
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={cn(
          'w-full rounded-[var(--r-xs)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]',
          error ? 'border-[var(--error)]' : 'border-[var(--border)]',
          className,
        )}
        {...rest}
      />
      {error && <p className="text-xs text-[var(--error)]">{error}</p>}
    </div>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label?: string;
  error?: string | null;
  options: { value: string; label: string }[];
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, id, options, className, ...rest },
  ref,
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={cn(
          'h-11 w-full rounded-[var(--r-xs)] border bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]',
          error ? 'border-[var(--error)]' : 'border-[var(--border)]',
          className,
        )}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-[var(--error)]">{error}</p>}
    </div>
  );
});

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
      />
    </div>
  );
}

/* ══════════════════════ Badge / StatusPill / Eta ══════════════════════ */
type BadgeTone = 'gold' | 'green' | 'cyan' | 'rose' | 'muted' | 'blue';
const TONE_COLOR: Record<BadgeTone, string> = {
  gold: 'var(--status-maintenance)',
  green: 'var(--success)',
  cyan: 'var(--status-idle)',
  rose: 'var(--ship-delayed)',
  muted: 'var(--text-muted)',
  blue: 'var(--accent)',
};
export function Badge({
  tone = 'muted',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  const c = TONE_COLOR[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        className,
      )}
      style={{ backgroundColor: soft(c), color: c }}
    >
      {children}
    </span>
  );
}

export const VEHICLE_STATUS_META: Record<VehicleStatus, { label: string; color: string }> = {
  active: { label: 'Active', color: 'var(--status-active)' },
  idle: { label: 'Idle', color: 'var(--status-idle)' },
  maintenance: { label: 'Maintenance', color: 'var(--status-maintenance)' },
  offline: { label: 'Offline', color: 'var(--status-offline)' },
};
export const SHIP_STATUS_META: Record<ShipmentStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'var(--ship-pending)' },
  'picked-up': { label: 'Picked Up', color: 'var(--ship-pending)' },
  'in-transit': { label: 'In Transit', color: 'var(--ship-transit)' },
  delayed: { label: 'Delayed', color: 'var(--ship-delayed)' },
  delivered: { label: 'Delivered', color: 'var(--ship-delivered)' },
  failed: { label: 'Failed', color: 'var(--ship-failed)' },
};

export function StatusPill({
  status,
  kind = 'vehicle',
  pulse = false,
}: {
  status: VehicleStatus | ShipmentStatus;
  kind?: 'vehicle' | 'shipment';
  pulse?: boolean;
}) {
  const meta =
    kind === 'vehicle'
      ? VEHICLE_STATUS_META[status as VehicleStatus]
      : SHIP_STATUS_META[status as ShipmentStatus];
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: soft(meta.color), color: meta.color }}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className="absolute inline-flex h-full w-full rounded-full opacity-75 ping-ring"
            style={{ backgroundColor: meta.color }}
          />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
      </span>
      {meta.label}
    </span>
  );
}

export function EtaBadge({ eta, delayed }: { eta: string | null; delayed: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[var(--r-xs)] border px-2.5 py-1 text-xs font-semibold"
      style={{
        borderColor: delayed ? 'var(--ship-delayed)' : 'var(--border)',
        color: delayed ? 'var(--ship-delayed)' : 'var(--text-primary)',
        backgroundColor: delayed ? soft('var(--ship-delayed)') : 'transparent',
      }}
    >
      {delayed && <AlertTriangle className="h-3.5 w-3.5" />}
      {eta ?? '—'}
    </span>
  );
}

/* ══════════════════════ Toggle ══════════════════════ */
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
        checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]',
      )}
    >
      <span
        className={cn(
          'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked && 'translate-x-5',
        )}
      />
    </button>
  );
}

/* ══════════════════════ Tabs ══════════════════════ */
export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-1">
      {tabs.map((t) => {
        const isActive = t.value === active;
        return (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={cn(
              'inline-flex items-center gap-2 rounded-[var(--r-sm)] px-3.5 py-2 text-sm font-medium transition',
              isActive
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
            )}
          >
            {t.label}
            {typeof t.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] font-semibold',
                  isActive ? 'bg-white/20' : 'bg-[var(--bg-secondary)]',
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ══════════════════════ Tooltip ══════════════════════ */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-[var(--r-xs)] bg-[var(--text-primary)] px-2 py-1 text-xs font-medium text-[var(--bg-primary)] opacity-0 transition-opacity group-hover/tt:opacity-100">
        {label}
      </span>
    </span>
  );
}

/* ══════════════════════ Modal ══════════════════════ */
export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]" onClick={onClose} />
      <div
        className={cn(
          'relative z-10 w-full rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-elevated)]',
          maxWidth,
        )}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-[var(--r-xs)] p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <p className="text-sm text-[var(--text-secondary)]">{description}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

/* ══════════════════════ Toaster ══════════════════════ */
const TOAST_ICON = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
} as const;
const TOAST_COLOR = {
  success: 'var(--success)',
  error: 'var(--error)',
  info: 'var(--accent)',
  warning: 'var(--warning)',
} as const;

export function Toaster({
  toasts,
  onRemove,
}: {
  toasts: { id: string; tone: 'success' | 'error' | 'info' | 'warning'; message: string }[];
  onRemove: (id: string) => void;
}) {
  return createPortal(
    <div className="pointer-events-none fixed bottom-5 right-5 z-[200] flex w-[min(92vw,360px)] flex-col gap-2.5">
      {toasts.map((t) => {
        const Icon = TOAST_ICON[t.tone];
        const color = TOAST_COLOR[t.tone];
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 shadow-[var(--shadow-elevated)]"
            style={{ borderLeft: `3px solid ${color}` }}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} />
            <p className="flex-1 text-sm text-[var(--text-primary)]">{t.message}</p>
            <button
              onClick={() => onRemove(t.id)}
              className="text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

/* ══════════════════════ Skeleton / EmptyState / Avatar ══════════════════════ */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-[var(--r-xs)] bg-[var(--bg-secondary)]', className)} />
  );
}

export function EmptyState({
  title,
  hint,
  icon,
  actionLabel,
  onAction,
}: {
  title: string;
  hint: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--r-lg)] border border-dashed border-[var(--border)] px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]">
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-[var(--text-muted)]">{hint}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}

/* ══════════════════════ Breadcrumb ══════════════════════ */
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-[var(--text-muted)]">/</span>}
          {it.to ? (
            <a href={it.to} className="transition hover:text-[var(--text-primary)]">
              {it.label}
            </a>
          ) : (
            <span className="text-[var(--text-secondary)]">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
