import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard, LegendItem } from '@/components/charts/ChartCard';
import { ANIMATION, GRID, MARGIN, X_AXIS, Y_AXIS } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { useI18n } from '@/i18n';
import { costTrend, type CostEvent } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';

interface CostTrendChartProps {
  subscriptions: Subscription[];
  months: number;
  className?: string;
}

/** Average monthly cost over time. Dots mark months when something changed it. */
export function CostTrendChart({ subscriptions, months, className }: CostTrendChartProps) {
  const { today, convert, money } = useApp();
  const { t, date } = useI18n();

  const data = useMemo(
    () =>
      costTrend(subscriptions, today, months, convert).map((point) => ({
        ...point,
        label: date(point.month, months > 12 ? 'monthYearShort' : 'monthShort'),
        title: date(point.month, 'monthYear'),
      })),
    [subscriptions, today, months, convert, date],
  );

  const describe = (event: CostEvent) => {
    const { subscription } = event;
    const amount = (value: number | undefined) => money(convert(value ?? 0, subscription.currency));
    return t(`event.${event.type}`, { name: subscription.name, from: amount(event.from), to: amount(event.to) });
  };

  const first = data[0]?.cost ?? 0;
  const last = data.at(-1)?.cost ?? 0;
  const change = last - first;

  return (
    <ChartCard
      className={className}
      title={t('analytics.trend')}
      description={t(change >= 0 ? 'analytics.trendUp' : 'analytics.trendDown', {
        from: money(first),
        to: money(last),
        count: months,
      })}
      height={230}
      legend={<LegendItem color="var(--secondary)" label={t('analytics.trendLegend')} />}
      table={{
        columns: [t('chart.month'), t('analytics.costPerMonth'), t('analytics.changes')],
        rows: data.map((d) => [d.title, money(d.cost), d.events.map(describe).join('; ') || t('list.none')]),
      }}
    >
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ ...MARGIN, right: 16 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...X_AXIS} minTickGap={16} padding={{ left: 12, right: 12 }} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => money(value, { whole: true })} />
          <Tooltip
            cursor={{ stroke: 'var(--line-strong)' }}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              return (
                <TooltipCard
                  title={d.title}
                  rows={[{ label: t('analytics.costPerMonth'), value: money(d.cost), color: 'var(--primary)' }]}
                  footer={
                    d.events.length > 0 &&
                    d.events.map((event) => <p key={`${event.type}-${event.subscription.id}`}>{describe(event)}</p>)
                  }
                />
              );
            }}
          />
          <Area
            type="stepAfter"
            dataKey="cost"
            stroke="var(--primary)"
            strokeWidth={2}
            strokeLinejoin="round"
            fill="var(--primary)"
            fillOpacity={0.12}
            activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--surface)', strokeWidth: 2 }}
            dot={({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) =>
              data[index ?? 0]?.events.length ? (
                <circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r={4.5}
                  fill="var(--secondary)"
                  stroke="var(--surface)"
                  strokeWidth={2}
                />
              ) : (
                <g key={index} />
              )
            }
            {...ANIMATION}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
