import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';

import { Button, Input, Select, Textarea } from '@/components/ui';
import { KpiCard, LogoRow, Reveal } from '@/components/shared';
import { FleetMap } from '@/components/FleetMap';
import { geofenceService, quoteService } from '@/lib/api';
import { useFleet } from '@/store/FleetStore';
import { useUI } from '@/store/providers';
import type { FleetKpi, Geofence, QuoteRequest, TrustLogo } from '@/types';

import heroImg from '@/assets/images/hero-fleet.jpg';
import shipmentImg from '@/assets/images/shipment-tracking.jpg';
import commandImg from '@/assets/images/command-center.jpg';
import vehicleImg from '@/assets/images/vehicle-route.jpg';
import globalImg from '@/assets/images/global-logistics.jpg';
import closingImg from '@/assets/images/enterprise-closing.jpg';

const KPIS: FleetKpi[] = [
  { id: 'activeDeliveries', label: 'Active Deliveries', value: 1284, format: 'integer', deltaPct: 8.2 },
  { id: 'onTimePct', label: 'On-Time Rate', value: 96.4, format: 'pct', deltaPct: 1.4 },
  { id: 'fleetUtilPct', label: 'Fleet Utilization', value: 87, format: 'pct', deltaPct: 3.1 },
];

const LOGOS: TrustLogo[] = [
  { id: '1', label: 'NORTHWIND' },
  { id: '2', label: 'Velstra' },
  { id: '3', label: 'CARGOMARK' },
  { id: '4', label: 'Helix Freight' },
  { id: '5', label: 'ORBIT LOGISTICS' },
  { id: '6', label: 'TransPac' },
];

const FEATURES = [
  {
    id: 'fleet',
    icon: Truck,
    title: 'Live Fleet Tracking',
    desc: 'Watch every vehicle glide across the map with 3-second GPS pings, geofence awareness, and driver attribution.',
    points: ['Real-time vehicle markers', 'Geofence entry/exit events', 'Driver & vehicle pairing'],
    image: vehicleImg,
  },
  {
    id: 'shipments',
    icon: Package,
    title: 'Shipment Visibility',
    desc: 'A single board for every shipment — route, ETAs, delay context, and a full status-history timeline.',
    points: ['Status filter tabs', 'Route & ETA mapping', 'Customer share links'],
    image: shipmentImg,
  },
  {
    id: 'alerts',
    icon: Bell,
    title: 'Operational Alerts',
    desc: 'Idle, delay, geofence-exit and maintenance signals — triaged by severity with one-tap acknowledge.',
    points: ['Severity-ordered queue', 'Acknowledge workflow', 'Linked vehicle & shipment'],
    image: commandImg,
  },
  {
    id: 'reports',
    icon: BarChart3,
    title: 'Utilization & On-Time',
    desc: 'Fleet utilization bars and on-time KPIs across rolling windows to benchmark performance over time.',
    points: ['Daily utilization chart', '7d / 30d on-time KPI', 'Trend deltas'],
    image: globalImg,
  },
] as const;

const quoteSchema = z.object({
  company: z.string().min(2, 'Company name is required'),
  contactName: z.string().min(2, 'Your name is required'),
  email: z.string().email('Enter a valid email'),
  fleetSize: z.string().min(1, 'Select a fleet size'),
  message: z.string().min(10, 'Tell us a little more (10+ chars)'),
});

function QuoteForm() {
  const { addToast } = useUI();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuoteRequest>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { company: '', contactName: '', email: '', fleetSize: '', message: '' },
  });

  const onSubmit = async (data: QuoteRequest) => {
    setSubmitting(true);
    await quoteService.submit(data);
    setSubmitting(false);
    addToast('success', 'Request received — our team will reach out within one business day.');
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="company" label="Company" error={errors.company?.message ?? null} {...register('company')} />
        <Input id="contactName" label="Your name" error={errors.contactName?.message ?? null} {...register('contactName')} />
      </div>
      <Input id="email" type="email" label="Work email" error={errors.email?.message ?? null} {...register('email')} />
      <Select
        id="fleetSize"
        label="Fleet size"
        options={[
          { value: '', label: 'Select a range' },
          { value: '1-10', label: '1–10 vehicles' },
          { value: '11-50', label: '11–50 vehicles' },
          { value: '51-200', label: '51–200 vehicles' },
          { value: '200+', label: '200+ vehicles' },
        ]}
        error={errors.fleetSize?.message ?? null}
        {...register('fleetSize')}
      />
      <Textarea id="message" label="What are you looking to solve?" rows={3} {...register('message')} error={errors.message?.message ?? null} />
      <Button type="submit" loading={submitting} className="w-full">
        Request a demo
      </Button>
    </form>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { vehicles, pings } = useFleet();
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [trackId, setTrackId] = useState('SHP-1041');
  const [activeFeature, setActiveFeature] = useState<(typeof FEATURES)[number]['id']>('fleet');

  useEffect(() => {
    geofenceService.list().then(setGeofences).catch(() => undefined);
  }, []);

  const active = FEATURES.find((f) => f.id === activeFeature)!;

  return (
    <div>
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="Commercial fleet in a modern logistics hub at dawn" className="h-full w-full object-cover opacity-[0.10]" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-primary)]/60 to-[var(--bg-primary)]" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-24">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-active)]" />
              Live fleet operations platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
              Command your fleet with operational intelligence.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[var(--text-secondary)]">
              FleetAxis unifies live vehicle tracking, shipment visibility, alerts, and reporting into one
              precision-built command center for modern logistics teams.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/auth/signup">
                <Button size="lg">
                  Start free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" size="lg">
                  View pricing
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex items-center gap-5 text-sm text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--success)]" /> No credit card
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--success)]" /> Enterprise-grade security
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-elevated)]">
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--status-active)] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--status-active)]" />
                  </span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">Live fleet map</span>
                </div>
                <span className="text-xs text-[var(--text-muted)]">{vehicles.length} vehicles · 3s pings</span>
              </div>
              <FleetMap
                vehicles={vehicles}
                pings={pings}
                geofences={geofences}
                className="h-[340px] sm:h-[400px]"
                showLegend
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── KPI row ───────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {KPIS.map((k) => (
              <KpiCard key={k.id} kpi={k} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Trust logos ───────── */}
      <section className="border-b border-[var(--border)] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Trusted by logistics teams moving at scale
          </p>
          <LogoRow logos={LOGOS} />
        </div>
      </section>

      {/* ───────── Feature tabs ───────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            One platform. Total operational clarity.
          </h2>
          <p className="mt-3 text-[var(--text-secondary)]">
            Every capability a dispatch team needs — from the live map to the on-time report.
          </p>
        </Reveal>

        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {FEATURES.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFeature(f.id)}
              className={`inline-flex items-center gap-2 rounded-[var(--r-sm)] border px-4 py-2.5 text-sm font-semibold transition ${
                activeFeature === f.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <f.icon className="h-4 w-4" />
              {f.title}
            </button>
          ))}
        </div>

        <Reveal key={active.id} className="mt-10 grid items-center gap-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-secondary)]">
            <img
              src={active.image}
              alt={active.title}
              loading="lazy"
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <active.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">{active.title}</h3>
            <p className="mt-2 text-[var(--text-secondary)]">{active.desc}</p>
            <ul className="mt-5 space-y-2.5">
              {active.points.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ───────── Tracking preview ───────── */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <span className="text-sm font-semibold text-[var(--accent)]">Customer self-service</span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Give every customer a live tracking link.
            </h2>
            <p className="mt-3 text-[var(--text-secondary)]">
              No login required. Share a public tracking page with a live map, ETA banner, and full status
              timeline — built for transparency and fewer “where is my shipment?” calls.
            </p>
            <div className="mt-6 flex max-w-md gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  className="h-11 w-full rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--bg-primary)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                  placeholder="SHP-1041"
                />
              </div>
              <Button onClick={() => navigate(`/track/${trackId || 'SHP-1041'}`)}>
                Track <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-primary)] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Reference</p>
                <p className="font-mono text-lg font-semibold text-[var(--text-primary)]">SHP-1041</p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--ship-transit)_16%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--ship-transit)]">
                In Transit
              </span>
            </div>
            <div className="mt-5 flex items-center justify-between text-sm">
              <span className="text-[var(--text-muted)]">ETA</span>
              <span className="font-semibold text-[var(--text-primary)]">Today, 2:20 PM</span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: 'Picked up — Central Depot', done: true },
                { label: 'Departed depot geofence', done: true },
                { label: 'On route to Harbor Plaza', done: false },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      s.done ? 'bg-[var(--success)] text-white' : 'border-2 border-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}
                  >
                    {s.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className={`text-sm ${s.done ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── ROI + Quote ───────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <span className="text-sm font-semibold text-[var(--accent)]">Outcomes</span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Built to move more, on time.
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                { value: '96.4%', label: 'On-time delivery rate', ctx: 'Rolling 7-day window' },
                { value: '−18%', label: 'Avg. idle time', ctx: 'After geofence alerts' },
                { value: '3s', label: 'GPS ping cadence', ctx: 'Near real-time visibility' },
                { value: '8', label: 'Data sources unified', ctx: 'One operations pane' },
              ].map((s) => (
                <div key={s.label} className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
                  <p className="text-3xl font-bold text-[var(--accent)]">{s.value}</p>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{s.label}</p>
                  <p className="text-xs text-[var(--text-muted)]">{s.ctx}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Request a demo</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Tell us about your operation and we'll tailor a walkthrough.
            </p>
            <div className="mt-5">
              <QuoteForm />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Closing CTA ───────── */}
      <section className="relative overflow-hidden border-t border-[var(--border)]">
        <img src={closingImg} alt="Fleet departing a depot at sunrise" className="absolute inset-0 h-full w-full object-cover opacity-15" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/85 to-[var(--bg-primary)]/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Ready to take command of your fleet?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--text-secondary)]">
              Deploy FleetAxis in minutes. Live map, shipment board, and alerts — all from one console.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <Link to="/auth/signup">
                <Button size="lg">
                  Get started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/track/SHP-1041">
                <Button variant="outline" size="lg">
                  Try live tracking
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
