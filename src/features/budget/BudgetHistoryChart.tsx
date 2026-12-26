import { useId, useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard, LegendItem } from '@/components/charts/ChartCard';
import { ANIMATION, GRID, HOVER_CURSOR, MARGIN, X_AXIS, Y_AXIS } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { useI18n } from '@/i18n';
import { monthlyTotals } from '@/lib/analytics';
import { addMonths, isSameMonth } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

const MONTHS_AHEAD = 3;

/** Nine months around today against the current budget. */
export function BudgetHistoryChart({ className }: { className?: string }) {
  const { state, today, convert, money } = useApp();
  const { t, date } = useI18n();
  const patternId = CSS.escape(useId());
  const { monthly } = state.budget;

  const data = useMemo(
    () =>
      monthlyTotals(state.subscriptions, addMonths(today, MONTHS_AHEAD), 9, today, convert).map((m) => ({
        label: date(m.month, 'monthShort'),
        title: date(m.month, 'monthYear'),
        total: m.total,
        over: m.total > monthly,
        future: m.month > today && !isSameMonth(m.month, today),
      })),
    [state.subscriptions, today, convert, date, monthly],
  );

  return (
    <ChartCard
      className={className}
      title={t('budget.history')}
      description={t('budget.historyBody')}
      height={256}
      legend={
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <LegendItem color="var(--primary)" label={t('budget.within')} />
          <LegendItem color="var(--warning)" label={t('budget.overBudget')} />
          <LegendItem hatched label={t('budget.forecast')} />
          <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
            <span aria-hidden className="w-5 border-t-2 border-dashed border-ink/75" />
            {t('budget.line', { amount: money(monthly) })}
          </span>
        </div>
      }
      table={{
        columns: [t('chart.month'), t('chart.total'), t('compare.difference')],
        rows: data.map((d) => [
          d.title,
          money(d.total),
          `${d.total > monthly ? '+' : '−'}${money(Math.abs(d.total - monthly))}`,
        ]),
      }}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={MARGIN}>
          <defs>
            {(['primary', 'warning'] as const).map((tone) => (
              <pattern
                key={tone}
                id={`${patternId}-${tone}`}
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="7" height="7" fill={`var(--${tone})`} opacity="0.35" />
                <rect width="3" height="7" fill={`var(--${tone})`} />
              </pattern>
            ))}
          </defs>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...X_AXIS} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => money(value, { whole: true })} />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              const difference = d.total - monthly;
              return (
                <TooltipCard
                  title={d.title}
                  rows={[
                    {
                      label: t(d.future ? 'chart.scheduled' : 'chart.total'),
                      value: money(d.total),
                      color: d.over ? 'var(--warning)' : 'var(--primary)',
                    },
                    { label: t('nav.budget'), value: money(monthly) },
                    {
                      label: t(difference > 0 ? 'budget.overBy' : 'budget.remaining'),
                      value: money(Math.abs(difference)),
                    },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="total" maxBarSize={24} radius={[4, 4, 0, 0]} {...ANIMATION}>
            {data.map((d) => {
              const tone = d.over ? 'warning' : 'primary';
              return <Cell key={d.title} fill={d.future ? `url(#${patternId}-${tone})` : `var(--${tone})`} />;
            })}
          </Bar>
          <ReferenceLine
            y={monthly}
            ifOverflow="extendDomain"
            stroke="var(--ink)"
            strokeOpacity={0.75}
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
