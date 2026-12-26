import { ArrowDown, ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { Sparkline } from '@/components/charts/Sparkline';
import { useI18n } from '@/i18n';
import { costTrend, monthlyRunRate, sumCharges, upcomingCharges } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { daysBetween } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

const UPCOMING_DAYS = 7;

/** The four headline figures, in one panel split by hairlines. */
export function SpendingSummary() {
  const { state, today, convert, money } = useApp();
  const { t, tn, relativeDay } = useI18n();
  const { subscriptions } = state;

  const monthly = monthlyRunRate(subscriptions, convert);
  const trend = costTrend(subscriptions, today, 13, convert).map((point) => point.cost);
  const change = monthly - trend[0];

  const count = (status: string) => subscriptions.filter((s) => s.status === status).length;
  const trials = count('trial');
  const paused = count('paused');

  const upcoming = upcomingCharges(subscriptions, today, UPCOMING_DAYS);
  const next = upcoming[0];

  return (
    <section
      aria-label={t('dashboard.summary')}
      className="grid overflow-hidden rounded-2xl border border-line bg-surface shadow-card grid-cols-2 xl:grid-cols-[1.45fr_1fr_1fr_1.15fr]"
    >
      <Figure
        label={t('dashboard.monthly')}
        value={money(monthly)}
        large
        className="max-sm:col-span-2 sm:border-r"
        aside={<Sparkline values={trend} label={t('dashboard.trendLabel')} className="h-9 w-28 shrink-0 self-end" />}
      >
        <span
          className={cn(
            'inline-flex items-center gap-1',
            change > 0.005 ? 'text-warning-ink' : change < -0.005 ? 'text-success-ink' : '',
          )}
        >
          {change > 0.005 && <ArrowUp className="size-3.5" aria-hidden />}
          {change < -0.005 && <ArrowDown className="size-3.5" aria-hidden />}
          {t(
            change > 0.005
              ? 'dashboard.upFromLastYear'
              : change < -0.005
                ? 'dashboard.downFromLastYear'
                : 'dashboard.sameAsLastYear',
            {
              amount: money(Math.abs(change)),
            },
          )}
        </span>
      </Figure>
      <Figure
        label={t('dashboard.annual')}
        value={money(monthly * 12)}
        className="max-sm:border-t max-sm:border-r xl:border-r"
      >
        {t('dashboard.annualNote')}
      </Figure>
      <Figure
        label={t('dashboard.active')}
        value={String(count('active'))}
        className="border-t sm:border-r xl:border-t-0"
      >
        {[trials > 0 && tn('dashboard.trials', trials), paused > 0 && tn('dashboard.paused', paused)]
          .filter(Boolean)
          .join(', ') || t('dashboard.allActive')}
      </Figure>
      <Figure
        label={t('dashboard.upcoming')}
        value={money(sumCharges(upcoming, convert))}
        className="border-t max-sm:col-span-2 xl:border-t-0"
      >
        {next
          ? t('dashboard.nextPayment', {
              name: next.subscription.name,
              when: relativeDay(daysBetween(today, next.date)).toLowerCase(),
            })
          : t('dashboard.nothingDue')}
      </Figure>
    </section>
  );
}

interface FigureProps {
  label: string;
  value: string;
  large?: boolean;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

function Figure({ label, value, large, aside, className, children }: FigureProps) {
  return (
    <div className={cn('flex min-w-0 justify-between gap-4 border-line p-5 sm:p-6', className)}>
      <div className="flex min-w-0 flex-col">
        <h2 className="text-sm font-normal tracking-normal text-muted">{label}</h2>
        <p
          className={cn(
            'mt-1.5 font-semibold tracking-[-0.03em]',
            large ? 'text-[2.125rem] leading-tight' : 'mt-[0.6875rem] text-[1.625rem] leading-tight',
          )}
        >
          {value}
        </p>
        <p className="mt-auto pt-2 text-[0.8125rem] text-muted">{children}</p>
      </div>
      {aside}
    </div>
  );
}
