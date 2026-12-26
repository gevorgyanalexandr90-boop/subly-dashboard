import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard, LegendItem } from '@/components/charts/ChartCard';
import { ANIMATION, GRID, HOVER_CURSOR, MARGIN, X_AXIS, Y_AXIS } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { Segmented } from '@/components/ui/Toggle';
import { useI18n } from '@/i18n';
import { monthlyTotals } from '@/lib/analytics';
import { addMonths } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

type Range = '6' | '12';

/** This year against the same months a year earlier. */
export function ComparisonCard({ className }: { className?: string }) {
  const { state, today, convert, money } = useApp();
  const { t, date } = useI18n();
  const [range, setRange] = useState<Range>('6');

  const data = useMemo(() => {
    const months = Number(range);
    const current = monthlyTotals(state.subscriptions, today, months, today, convert);
    const previous = monthlyTotals(state.subscriptions, addMonths(today, -12), months, today, convert);
    return current.map((entry, i) => ({
      label: date(entry.month, 'monthShort'),
      title: date(entry.month, 'monthYear'),
      current: entry.total,
      previous: previous[i].total,
    }));
  }, [range, state.subscriptions, today, convert, date]);

  const currentTotal = data.reduce((sum, d) => sum + d.current, 0);
  const difference = currentTotal - data.reduce((sum, d) => sum + d.previous, 0);

  return (
    <ChartCard
      className={className}
      title={t('compare.title')}
      description={t(difference >= 0 ? 'compare.more' : 'compare.less', {
        total: money(currentTotal),
        amount: money(Math.abs(difference)),
      })}
      actions={
        <Segmented
          label={t('chart.range')}
          value={range}
          onChange={setRange}
          options={[
            { value: '6', label: t('chart.months', { count: 6 }) },
            { value: '12', label: t('chart.months', { count: 12 }) },
          ]}
        />
      }
      legend={
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <LegendItem color="var(--primary)" label={t('compare.thisYear')} />
          <LegendItem color="var(--cat-other)" label={t('compare.yearBefore')} />
        </div>
      }
      table={{
        columns: [t('chart.month'), t('compare.thisYear'), t('compare.yearBefore')],
        rows: data.map((d) => [d.title, money(d.current), money(d.previous)]),
      }}
      height={264}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={MARGIN} barGap={2} barCategoryGap="24%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...X_AXIS} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => money(value, { whole: true })} />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              const change = d.current - d.previous;
              return (
                <TooltipCard
                  title={d.title}
                  rows={[
                    { label: t('compare.thisYear'), value: money(d.current), color: 'var(--primary)' },
                    { label: t('compare.yearBefore'), value: money(d.previous), color: 'var(--cat-other)' },
                    { label: t('compare.difference'), value: `${change < 0 ? '−' : '+'}${money(Math.abs(change))}` },
                  ]}
                />
              );
            }}
          />
          <Bar
            dataKey="previous"
            fill="var(--cat-other)"
            fillOpacity={0.55}
            radius={[4, 4, 0, 0]}
            maxBarSize={22}
            {...ANIMATION}
          />
          <Bar dataKey="current" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={22} {...ANIMATION} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
