import { useMemo } from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from '@/components/charts/ChartCard';
import { ANIMATION, HOVER_CURSOR } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { CATEGORY_IDS, categoryColor } from '@/data/categories';
import { useI18n } from '@/i18n';
import { toShares, type MonthTotal } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { CategoryId } from '@/types';

export const ROW_HEIGHT = 44;

/** What each category cost over the selected range. */
export function CategorySpendingChart({ months, className }: { months: MonthTotal[]; className?: string }) {
  const { money } = useApp();
  const { t, percent } = useI18n();

  const data = useMemo(() => {
    const totals = Object.fromEntries(
      CATEGORY_IDS.map((id) => [id, months.reduce((sum, m) => sum + m.byCategory[id], 0)]),
    ) as Record<CategoryId, number>;
    return toShares(totals).map((entry) => ({
      ...entry,
      label: t(`category.${entry.category}`),
      amount: money(entry.total),
    }));
  }, [months, money, t]);

  return (
    <ChartCard
      className={className}
      title={t('analytics.category')}
      description={t('analytics.categoryBody', { count: months.length })}
      height={Math.max(120, data.length * ROW_HEIGHT)}
      table={{
        columns: [t('form.category'), t('chart.share'), t('chart.total')],
        rows: data.map((d) => [d.label, percent(d.share), d.amount]),
      }}
    >
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 72, bottom: 0, left: 4 }}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis
            type="category"
            dataKey="label"
            axisLine={false}
            tickLine={false}
            width={122}
            tick={{ fill: 'var(--ink)', fontSize: 13 }}
            interval={0}
          />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              return (
                <TooltipCard
                  title={d.label}
                  rows={[
                    { label: t('chart.total'), value: d.amount, color: categoryColor(d.category) },
                    { label: t('chart.share'), value: percent(d.share) },
                    { label: t('chart.average'), value: money(d.total / months.length) },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="total" barSize={16} radius={[0, 4, 4, 0]} minPointSize={3} {...ANIMATION}>
            {data.map((d) => (
              <Cell key={d.category} fill={categoryColor(d.category)} />
            ))}
            <LabelList dataKey="amount" position="right" fill="var(--ink)" fontSize={13} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
