import { useMemo, useState } from 'react';
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SERVICE_LOGOS } from '@/components/brand/serviceLogos';
import { ChartCard } from '@/components/charts/ChartCard';
import { ANIMATION, HOVER_CURSOR } from '@/components/charts/chartTheme';
import { TooltipCard } from '@/components/charts/ChartTooltip';
import { Segmented } from '@/components/ui/Toggle';
import { categoryColor } from '@/data/categories';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useI18n } from '@/i18n';
import { monthlyCost } from '@/lib/billing';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';
import { ROW_HEIGHT } from './CategorySpendingChart';

type Basis = 'month' | 'year';

/** Active subscriptions on the same scale, whatever their billing cycle. */
export function PriceComparisonChart({
  subscriptions,
  className,
}: {
  subscriptions: Subscription[];
  className?: string;
}) {
  const { convert, money } = useApp();
  const { t } = useI18n();
  const [basis, setBasis] = useState<Basis>('month');
  const labelWidth = useMediaQuery('(max-width: 639px)') ? 150 : 188;

  const data = useMemo(
    () =>
      subscriptions
        .filter((s) => s.status === 'active')
        .map((subscription) => {
          const cost = convert(monthlyCost(subscription), subscription.currency) * (basis === 'year' ? 12 : 1);
          return { id: subscription.id, name: subscription.name, subscription, cost, label: money(cost) };
        })
        .sort((a, b) => b.cost - a.cost),
    [subscriptions, basis, convert, money],
  );

  return (
    <ChartCard
      className={className}
      title={t('analytics.prices')}
      description={t('analytics.pricesBody')}
      height={Math.max(120, data.length * ROW_HEIGHT)}
      actions={
        <Segmented
          label={t('analytics.prices')}
          value={basis}
          onChange={setBasis}
          options={[
            { value: 'month', label: t('chart.month') },
            { value: 'year', label: t('chart.year') },
          ]}
        />
      }
      table={{
        columns: [t('list.service'), t('cycle.label'), t(basis === 'month' ? 'per.monthly' : 'per.yearly')],
        rows: data.map((d) => [d.name, t(`cycle.${d.subscription.cycle}`), d.label]),
      }}
    >
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 72, bottom: 0, left: 4 }}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis
            type="category"
            dataKey="id"
            axisLine={false}
            tickLine={false}
            width={labelWidth}
            interval={0}
            tick={({ x, y, payload }: { x: number | string; y: number | string; payload: { value: string } }) => (
              <ServiceTick
                width={labelWidth}
                x={Number(x)}
                y={Number(y)}
                subscription={data.find((d) => d.id === payload.value)?.subscription}
              />
            )}
          />
          <Tooltip
            cursor={HOVER_CURSOR}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              if (!active || !d) return null;
              const { subscription } = d;
              return (
                <TooltipCard
                  title={d.name}
                  rows={[
                    {
                      label: t(basis === 'month' ? 'details.monthlyAverage' : 'details.perYear'),
                      value: d.label,
                      color: 'var(--primary)',
                    },
                    {
                      label: t('analytics.billed'),
                      value: `${money(convert(subscription.price, subscription.currency))} ${t(`per.${subscription.cycle}`)}`,
                    },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="cost" fill="var(--primary)" barSize={16} radius={[0, 4, 4, 0]} minPointSize={3} {...ANIMATION}>
            <LabelList dataKey="label" position="right" fill="var(--ink)" fontSize={13} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

const TILE = 26;

/** Axis label drawn as a logo tile plus the service name, inside the chart's SVG. */
function ServiceTick({
  x,
  y,
  width,
  subscription,
}: {
  x: number;
  y: number;
  width: number;
  subscription?: Subscription;
}) {
  if (!subscription) return <g />;
  const logo = subscription.serviceId && SERVICE_LOGOS[subscription.serviceId];
  const left = x - width + 8;
  const maxLength = Math.floor((width - 40) / 7);
  const name =
    subscription.name.length > maxLength
      ? `${subscription.name.slice(0, maxLength - 1).trimEnd()}…`
      : subscription.name;
  return (
    <g>
      <rect
        x={left}
        y={y - TILE / 2}
        width={TILE}
        height={TILE}
        rx={7.5}
        fill={logo ? '#fff' : categoryColor(subscription.category)}
        stroke="var(--line)"
      />
      {logo ? (
        <image href={logo} x={left + 4.5} y={y - TILE / 2 + 4.5} width={TILE - 9} height={TILE - 9} />
      ) : (
        <text x={left + TILE / 2} y={y + 4.5} textAnchor="middle" fill="#fff" fontSize={13} fontWeight={600}>
          {subscription.name.charAt(0).toUpperCase()}
        </text>
      )}
      <text x={left + TILE + 9} y={y + 4.5} fill="var(--ink)" fontSize={13}>
        {name}
      </text>
    </g>
  );
}
