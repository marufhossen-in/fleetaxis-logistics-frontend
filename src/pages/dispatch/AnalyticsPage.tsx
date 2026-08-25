import { Brain, Droplet, Gauge, Timer, TrendingDown, TrendingUp } from 'lucide-react';

import { ProGate, PlanBadge } from '@/components/plan';
import { BarChart, DonutChart, LinePath } from '@/components/charts';
import type { BarDatum } from '@/components/charts';
import { PageHeader, StatCard } from '@/components/shared';
import { Badge } from '@/components/ui';
import { FUEL_RECORDS, INSIGHTS } from '@/data/driverData';
import { formatCurrency } from '@/lib/format';

const SEVERITY_TONE = { critical: 'rose', warning: 'gold', info: 'blue' } as const;
const SEVERITY_COLOR = { critical: 'var(--error)', warning: 'var(--warning)', info: 'var(--accent)' } as const;

function Content() {
  const deliveryBars: BarDatum[] = [
    { label: 'Mon', value: 182 }, { label: 'Tue', value: 201 }, { label: 'Wed', value: 176 },
    { label: 'Thu', value: 228 }, { label: 'Fri', value: 241 }, { label: 'Sat', value: 134 },
    { label: 'Sun', value: 88 },
  ];
  const utilTrend = [62, 68, 64, 71, 74, 78, 81];

  return (
    <div>
      <PageHeader
        title="Advanced analytics"
        subtitle="Predictive intelligence, fuel economics, and AI operations insights."
        actions={<PlanBadge />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Fleet MPG" value="7.1" icon={<Gauge className="h-5 w-5" />} delta={-4.2} hint="Rolling 7-day" />
        <StatCard label="Cost / mile" value={formatCurrency(0.38)} icon={<Droplet className="h-5 w-5" />} delta={2.1} hint="Fuel + maint." />
        <StatCard label="ETA accuracy" value="94.3%" icon={<Timer className="h-5 w-5" />} delta={3.4} hint="Predictive model" />
        <StatCard label="Idle cost / wk" value={formatCurrency(1240)} icon={<TrendingDown className="h-5 w-5" />} delta={-6.8} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Daily deliveries</p>
          <p className="text-xs text-[var(--text-muted)]">Completed shipments per day</p>
          <div className="mt-5">
            <BarChart data={deliveryBars} height={220} />
          </div>
        </div>
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">On-time performance</p>
          <div className="mt-4 flex flex-col items-center">
            <DonutChart value={96.4} size={170} sublabel="on-time" />
            <p className="mt-3 text-xs text-[var(--text-muted)]">+1.4% vs last period</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Utilization trend</p>
          <p className="text-xs text-[var(--text-muted)]">Fleet active-hours utilization (%)</p>
          <div className="mt-4">
            <LinePath values={utilTrend} width={520} height={120} />
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-[var(--success)]">
            <TrendingUp className="h-4 w-4" /> +19 pts over 7 days
          </div>
        </div>

        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Brain className="h-4 w-4 text-[var(--accent)]" /> AI operations insights
          </p>
          <div className="space-y-2.5">
            {INSIGHTS.map((ins) => (
              <div
                key={ins.id}
                className="flex items-start gap-3 rounded-[var(--r-sm)] border border-[var(--border)] p-3"
                style={{ borderLeft: `3px solid ${SEVERITY_COLOR[ins.severity]}` }}
              >
                <Badge tone={SEVERITY_TONE[ins.severity]}>{ins.metric}</Badge>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{ins.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{ins.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Fuel &amp; cost records</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                <th className="py-2 pr-4 font-medium">Vehicle</th>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Gallons</th>
                <th className="py-2 pr-4 font-medium">Cost</th>
                <th className="py-2 font-medium">MPG</th>
              </tr>
            </thead>
            <tbody>
              {FUEL_RECORDS.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-2.5 pr-4 font-mono font-medium text-[var(--text-primary)]">{r.vehicleId}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{r.date}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{r.gallons}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{formatCurrency(r.cost)}</td>
                  <td className="py-2.5">
                    <span className={r.mpg >= 7.2 ? 'font-semibold text-[var(--success)]' : 'text-[var(--text-secondary)]'}>{r.mpg}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ProGate feature="Advanced Analytics" icon={<Brain className="h-7 w-7" />}>
      <Content />
    </ProGate>
  );
}
