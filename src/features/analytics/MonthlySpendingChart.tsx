import { useMemo, useState } from 'react';
import { Bar, BarChart, BarStack, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from '@/components/charts/ChartCard';
import { ANIMATION, GRID, HOVER_CURSOR, MARGIN, X_AXIS, Y_AXIS } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { CATEGORY_IDS, categoryColor } from '@/data/categories';
import { useI18n } from '@/i18n';
import type { MonthTotal } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';
import type { CategoryId } from '@/types';

/** Real payments per month, stacked by category. Legend entries switch categories on and off. */
export function MonthlySpendingChart({ months, className }: { months: MonthTotal[]; className?: string }) {
  const { money } = useApp();
  const { t, date } = useI18n();
  const [hidden, setHidden] = useState<CategoryId[]>([]);

  const categories = useMemo(() => CATEGORY_IDS.filter((id) => months.some((m) => m.byCategory[id] > 0)), [months]);
  const visible = categories.filter((id) => !hidden.includes(id));
  const long = months.length > 12;

  const data = months.map((m) => ({
    ...m.byCategory,
    label: date(m.month, long ? 'monthYearShort' : 'monthShort'),
    title: date(m.month, 'monthYear'),
    scheduled: m.scheduled,
    total: visible.reduce((sum, id) => sum + m.byCategory[id], 0),
  }));

  const toggle = (id: CategoryId) =>
    setHidden((current) =>
      current.includes(id)
        ? current.filter((c) => c !== id)
        : current.length === categories.length - 1
          ? []
          : [...current, id],
    );

  return (
    <ChartCard
      className={className}
      title={t('analytics.monthly')}
      description={t('analytics.monthlyBody')}
      height={300}
      table={{
        columns: [t('chart.month'), ...visible.map((id) => t(`category.${id}`)), t('chart.total')],
        rows: data.map((d) => [d.title, ...visible.map((id) => money(d[id])), money(d.total)]),
      }}
      legend={
        <div className="-mx-1.5 flex flex-wrap gap-1">
          {categories.map((id) => {
            const on = !hidden.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(id)}
                className={cn(
                  'flex h-8 items-center gap-2 rounded-lg px-2 text-[0.8125rem] transition-[background-color,opacity] hover:bg-hover',
                  on ? 'text-ink' : 'text-muted line-through opacity-60',
                )}
              >
                <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: categoryColor(id) }} />
                {t(`category.${id}`)}
              </button>
            );
          })}
        </div>
      }
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={MARGIN} barCategoryGap="22%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...X_AXIS} minTickGap={12} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => money(value, { whole: true })} />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              return (
                <TooltipCard
                  title={d.title}
                  rows={[
                    ...visible
                      .filter((id) => d[id] > 0)
                      .map((id) => ({ label: t(`category.${id}`), value: money(d[id]), color: categoryColor(id) })),
                    { label: t('chart.total'), value: money(d.total) },
                  ]}
                  footer={
                    d.scheduled > 0 && hidden.length === 0
                      ? t('chart.stillToCome', { amount: money(d.scheduled) })
                      : undefined
                  }
                />
              );
            }}
          />
          <BarStack radius={[4, 4, 0, 0]}>
            {visible.map((id) => (
              <Bar
                key={id}
                dataKey={id}
                fill={categoryColor(id)}
                stroke="var(--surface)"
                strokeWidth={1.5}
                maxBarSize={24}
                {...ANIMATION}
              />
            ))}
          </BarStack>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
