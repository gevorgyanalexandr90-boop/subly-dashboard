import { useId, useMemo } from 'react';
import {
  Bar,
  BarChart,
  BarStack,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard, LegendItem } from '@/components/charts/ChartCard';
import { ANIMATION, AXIS_TICK, GRID, HOVER_CURSOR, X_AXIS, Y_AXIS } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { useI18n } from '@/i18n';
import { yearlyTotals, type YearTotal } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';

const YEARS = 4;

/** Paid per calendar year, plus what is already scheduled through next year. */
export function AnnualSpendingChart({
  subscriptions,
  className,
}: {
  subscriptions: Subscription[];
  className?: string;
}) {
  const { today, convert, money } = useApp();
  const { t } = useI18n();
  const patternId = useId();
  const data = useMemo(() => yearlyTotals(subscriptions, today, YEARS, convert), [subscriptions, today, convert]);

  // The total sits on the top segment, whichever one that is.
  const totalLabel = {
    position: 'top',
    offset: 8,
    formatter: (value: unknown) => (value == null ? '' : money(Number(value), { whole: true })),
    ...AXIS_TICK,
  } as const;

  return (
    <ChartCard
      className={className}
      title={t('analytics.annual')}
      description={t('analytics.annualBody')}
      height={300}
      legend={
        <div className="flex h-8 flex-wrap items-center gap-x-5">
          <LegendItem color="var(--primary)" label={t('chart.paid')} />
          <LegendItem hatched label={t('chart.scheduled')} />
        </div>
      }
      table={{
        columns: [t('chart.year'), t('chart.paid'), t('chart.scheduled'), t('chart.total')],
        rows: data.map((d) => [d.year, money(d.paid), money(d.scheduled), money(d.total)]),
      }}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 24, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="var(--primary)" opacity="0.35" />
              <rect width="3" height="7" fill="var(--primary)" />
            </pattern>
          </defs>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="year" {...X_AXIS} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => money(value, { whole: true })} />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              return (
                <TooltipCard
                  title={d.year}
                  rows={[
                    ...(d.paid > 0 ? [{ label: t('chart.paid'), value: money(d.paid), color: 'var(--primary)' }] : []),
                    ...(d.scheduled > 0
                      ? [
                          {
                            label: t('chart.scheduled'),
                            value: money(d.scheduled),
                            color: 'var(--primary)',
                            hatched: true,
                          },
                        ]
                      : []),
                    { label: t('chart.total'), value: money(d.total) },
                  ]}
                />
              );
            }}
          />
          <BarStack radius={[4, 4, 0, 0]}>
            <Bar dataKey="paid" fill="var(--primary)" maxBarSize={24} {...ANIMATION}>
              <LabelList dataKey={(d: YearTotal) => (d.scheduled > 0 ? null : d.total)} {...totalLabel} />
            </Bar>
            <Bar dataKey="scheduled" fill={`url(#${CSS.escape(patternId)})`} maxBarSize={24} {...ANIMATION}>
              <LabelList dataKey={(d: YearTotal) => (d.scheduled > 0 ? d.total : null)} {...totalLabel} />
            </Bar>
          </BarStack>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
