import { useEffect, useState } from 'react';
import { Download, PackageCheck, Timer, TrendingUp } from 'lucide-react';

import { Button, Tabs } from '@/components/ui';
import { BarChart } from '@/components/charts';
import type { BarDatum } from '@/components/charts';
import { DonutChart } from '@/components/charts';
import { PageHeader, StatCard } from '@/components/shared';
import { reportService } from '@/lib/api';
import { formatNumber } from '@/lib/format';
import type { OnTimeStat, UtilizationRow } from '@/types';

export default function ReportsPage() {
  const [rows, setRows] = useState<UtilizationRow[]>([]);
  const [stat, setStat] = useState<OnTimeStat | null>(null);
  const [window, setWindow] = useState<'7d' | '30d'>('7d');

  useEffect(() => {
    reportService.utilization().then(setRows).catch(() => undefined);
  }, []);

  useEffect(() => {
    reportService.onTime(window).then(setStat).catch(() => undefined);
  }, [window]);

  const bars: BarDatum[] = rows.map((r) => ({
    label: r.day,
    value: Math.round((r.activeHours / r.totalHours) * 100),
  }));
  const maxBar = bars.find((b) => b.value === Math.max(...bars.map((x) => x.value), 0));
  const utilPct = rows.length
    ? Math.round((rows.reduce((a, r) => a + r.activeHours, 0) / rows.reduce((a, r) => a + r.totalHours, 0)) * 100)
    : 0;

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Utilization and on-time performance."
        actions={
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="On-time rate" value={stat ? `${stat.onTimePct}%` : '—'} icon={<PackageCheck className="h-5 w-5" />} delta={1.4} hint={window} />
        <StatCard label="Avg. delay" value={stat ? `${stat.avgDelayMin} min` : '—'} icon={<Timer className="h-5 w-5" />} delta={-2.3} />
        <StatCard label="Deliveries" value={stat ? formatNumber(stat.deliveries) : '—'} icon={<TrendingUp className="h-5 w-5" />} delta={5.1} hint={window} />
        <StatCard label="Fleet utilization" value={`${utilPct}%`} icon={<TrendingUp className="h-5 w-5" />} delta={3.1} hint="7-day" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Daily fleet utilization</p>
              <p className="text-xs text-[var(--text-muted)]">Active hours as % of available hours</p>
            </div>
          </div>
          <BarChart data={bars.map((b) => ({ ...b, highlight: b.label === maxBar?.label }))} height={240} />
        </div>

        <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--text-primary)]">On-time delivery</p>
          </div>
          <div className="mb-5 w-fit">
            <Tabs
              tabs={[
                { value: '7d', label: '7d' },
                { value: '30d', label: '30d' },
              ]}
              active={window}
              onChange={setWindow}
            />
          </div>
          <div className="flex flex-col items-center">
            <DonutChart value={stat?.onTimePct ?? 0} size={170} sublabel={`of ${stat ? formatNumber(stat.deliveries) : 0}`} />
            <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">
              Avg. delay <span className="font-semibold text-[var(--text-primary)]">{stat?.avgDelayMin ?? 0} min</span> when late
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
