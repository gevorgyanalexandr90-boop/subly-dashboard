import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { costEvents, type MonthTotal } from '@/lib/analytics';
import { monthlyCost } from '@/lib/billing';
import { addMonths } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';

interface InsightStripProps {
  subscriptions: Subscription[];
  months: MonthTotal[];
}

export function InsightStrip({ subscriptions, months }: InsightStripProps) {
  const { today, convert, money } = useApp();
  const { t, tn, date, percent } = useI18n();

  const total = months.reduce((sum, m) => sum + m.total, 0);
  const peak = months.reduce((a, b) => (b.total > a.total ? b : a));

  const increases = costEvents(subscriptions, addMonths(today, -12), today).filter(
    (event) => event.type === 'increase' && event.subscription.status === 'active',
  );
  const extra = increases.reduce(
    (sum, { subscription, from = 0, to = 0 }) =>
      sum + convert(monthlyCost(subscription, to) - monthlyCost(subscription, from), subscription.currency),
    0,
  );

  const active = subscriptions
    .filter((s) => s.status === 'active')
    .map((s) => ({ s, cost: convert(monthlyCost(s), s.currency) }));
  const activeTotal = active.reduce((sum, entry) => sum + entry.cost, 0);
  const top = active.toSorted((a, b) => b.cost - a.cost)[0];

  return (
    <section
      aria-label={t('analytics.highlights')}
      className="grid overflow-hidden rounded-2xl border border-line bg-surface shadow-card sm:grid-cols-2 xl:grid-cols-4"
    >
      <Insight label={t('insight.average')} value={money(total / months.length)} className="sm:border-r">
        {t('insight.averageBody', { total: money(total), count: months.length })}
      </Insight>
      <Insight label={t('insight.peak')} value={date(peak.month, 'monthYear')} className="max-sm:border-t xl:border-r">
        {t('insight.peakBody', { amount: money(peak.total) })}
      </Insight>
      <Insight
        label={t('insight.top')}
        value={top?.s.name ?? t('list.none')}
        className="border-t sm:border-r xl:border-t-0"
      >
        {top ? t('insight.topBody', { share: percent(top.cost / activeTotal) }) : t('insight.topNone')}
      </Insight>
      <Insight
        label={t('insight.increases')}
        value={extra > 0 ? `+${money(extra)}` : money(0)}
        className="border-t xl:border-t-0"
      >
        {increases.length > 0
          ? tn('insight.increasesBody', increases.length, {
              names: increases.map((event) => event.subscription.name).join(', '),
            })
          : t('insight.noIncreases')}
      </Insight>
    </section>
  );
}

const Insight = ({
  label,
  value,
  className,
  children,
}: {
  label: string;
  value: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={`min-w-0 border-line p-5 sm:p-6 ${className ?? ''}`}>
    <h2 className="text-sm font-normal tracking-normal text-muted">{label}</h2>
    <p className="mt-1.5 text-[1.375rem] leading-tight font-semibold tracking-[-0.025em]">{value}</p>
    <p className="mt-1.5 text-[0.8125rem] text-muted">{children}</p>
  </div>
);
