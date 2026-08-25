import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, MapPin, PackageSearch, Radio, Search, ShieldCheck, Truck, Users } from 'lucide-react';

import { Button, EmptyState } from '@/components/ui';
import { PageHeader, Reveal } from '@/components/shared';
import { SearchInput } from '@/components/ui';

const FEATURE_BLOCKS = [
  { icon: Radio, title: 'Real-time GPS pings', desc: 'Vehicle markers glide between 3-second telemetry updates with heading and speed.' },
  { icon: ShieldCheck, title: 'Geofence automation', desc: 'Depot and delivery-zone geofences trigger entry/exit events and alerts automatically.' },
  { icon: PackageSearch, title: 'Shipment board', desc: 'Filter by status, inspect routes, and follow each shipment through its lifecycle.' },
  { icon: Truck, title: 'Driver mobile portal', desc: 'Touch-first stop lists, status updates, and delay reporting from the cab.' },
  { icon: MapPin, title: 'Public tracking links', desc: 'No-login customer pages with live map, ETA, and a full status timeline.' },
  { icon: Eye, title: 'Utilization & on-time', desc: 'Daily utilization bars and 7/30-day on-time KPIs to benchmark performance.' },
];

const FAQS = [
  { q: 'Do I need a backend to run the demo?', a: 'No. FleetAxis ships in mock mode by default, reading bundled JSON. Set VITE_API_URL to connect a real API with zero code changes.' },
  { q: 'How often do vehicle positions update?', a: 'The mock ping simulator dispatches a SET_PING every 3 seconds. The same action accepts your live telemetry channel — one import swap.' },
  { q: 'Is there a customer-facing tracking page?', a: 'Yes. /track/:shipmentId is public and requires no login. It renders a live mini-map, ETA banner, and status timeline.' },
  { q: 'Does the driver portal work on phones?', a: 'The driver portal is mobile-first with 44–48px touch targets and a compact density tuned for in-cab use.' },
  { q: 'Can I change plans later?', a: 'Absolutely. Pricing is dynamic — pick any plan, and upgrade or downgrade from billing settings at any time.' },
  { q: 'Is my data secure?', a: 'FleetAxis is frontend-only. Secrets never belong in VITE_ variables, and all sensitive integrations stay server-side.' },
];

export function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="Everything your dispatch team needs"
        subtitle="A complete operational toolkit — from the live map to the on-time report."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_BLOCKS.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.08}>
            <div className="h-full rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-strong)]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">{f.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{f.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-12 rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--bg-surface)] p-8 text-center">
        <h3 className="text-2xl font-bold text-[var(--text-primary)]">See it live on the map</h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
          Explore the dispatcher console with eight vehicles, ten shipments, and a live ping feed.
        </p>
        <Link to="/auth/signup" className="mt-5 inline-block">
          <Button size="lg">
            Open the console <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </Reveal>
    </div>
  );
}

export function AboutPage() {
  const team = [
    { name: 'Elena Marsh', role: 'CEO & Co-founder' },
    { name: 'Ravi Anand', role: 'CTO & Co-founder' },
    { name: 'Sara Lindqvist', role: 'VP Operations' },
    { name: 'Marcus Cole', role: 'Head of Product' },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader title="About FleetAxis" subtitle="Precision tooling for the people who keep freight moving." />
      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-6">
            <Compass className="h-6 w-6 text-[var(--accent)]" />
            <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)]">Our mission</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Give every logistics team the same operational clarity as the largest carriers — without the
              enterprise price tag or integration nightmare.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="h-full rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-6">
            <Eye className="h-6 w-6 text-[var(--accent)]" />
            <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)]">Our vision</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              A single source of truth for fleet movement — where dispatchers, drivers, and customers all see
              the same live picture of every shipment.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { v: '5,000+', l: 'Shipments/day' },
          { v: '120+', l: 'Fleets onboarded' },
          { v: '96.4%', l: 'On-time rate' },
          { v: '24/7', l: 'Operations' },
        ].map((s) => (
          <div key={s.l} className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 text-center">
            <p className="text-2xl font-bold text-[var(--accent)]">{s.v}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{s.l}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-bold text-[var(--text-primary)]">Leadership</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m) => (
          <div key={m.name} className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              <Users className="h-7 w-7" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{m.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{m.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HelpPage() {
  const [query, setQuery] = useState('');
  const filtered = FAQS.filter(
    (f) => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader title="Help center" subtitle="Answers to the most common questions about FleetAxis." />
      <SearchInput value={query} onChange={setQuery} placeholder="Search the help center…" className="mb-6" />
      {filtered.length === 0 ? (
        <EmptyState title="No matches" hint="Try a different search term." icon={<Search className="h-5 w-5" />} />
      ) : (
        <div className="space-y-3">
          {filtered.map((f, i) => (
            <FaqRow key={i} q={f.q} a={f.a} />
          ))}
        </div>
      )}
    </div>
  );
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg-surface)]">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between px-5 py-4 text-left">
        <span className="text-sm font-semibold text-[var(--text-primary)]">{q}</span>
        <span className="text-[var(--text-muted)]">{open ? '−' : '+'}</span>
      </button>
      {open && <p className="px-5 pb-4 text-sm text-[var(--text-secondary)]">{a}</p>}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-[var(--accent)]">404</p>
      <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">This route is off the map.</h1>
      <p className="mt-2 text-[var(--text-secondary)]">
        The page you're looking for doesn't exist. Try tracking a shipment instead.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button>Back home</Button>
        </Link>
        <Link to="/track/SHP-1041">
          <Button variant="outline">Track a shipment</Button>
        </Link>
      </div>
    </div>
  );
}
