import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { budgetTone } from '@/components/ui/Meter';
import { useI18n } from '@/i18n';
import type { MonthTotal } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';

const GROW = { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] } as const;

const HATCH = {
  primary: '',
  warning: '[--hatch:var(--warning)]',
  danger: '[--hatch:var(--danger)]',
  success: '',
} as const;

const FILL = { primary: 'bg-primary', warning: 'bg-warning', danger: 'bg-danger', success: 'bg-success' } as const;

/** This month's budget as one bar: paid, still to come, and what is left. */
export function BudgetOverview({ month, className }: { month: MonthTotal; className?: string }) {
  const { state, money } = useApp();
  const { t, date, percent } = useI18n();
  const { monthly, warnAt } = state.budget;

  const used = month.total / monthly;
  const left = monthly - month.total;
  const tone = budgetTone(used, warnAt);
  // Past the limit, the bar rescales so the overspend stays visible.
  const scale = Math.max(monthly, month.total);
  const width = (amount: number) => `${(amount / scale) * 100}%`;

  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-sm font-normal tracking-normal text-muted">
            {t('budget.usedIn', { month: date(month.month, 'month') })}
          </h2>
          <p className="mt-1.5 text-[2.375rem] leading-none font-semibold tracking-[-0.035em]">{money(month.total)}</p>
          <p className="mt-2 text-muted">{t('budget.ofBudget', { amount: money(monthly) })}</p>
        </div>
        <p
          className={cn(
            'text-[1.75rem] leading-none font-semibold tracking-[-0.03em]',
            tone === 'danger' ? 'text-danger-ink' : tone === 'warning' ? 'text-warning-ink' : 'text-ink',
          )}
        >
          {percent(used)}
        </p>
      </div>

      <div className="relative mt-7 mb-8">
        <div
          role="meter"
          aria-label={t('budget.used')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.round(used * 100))}
          className="flex h-7 gap-[3px] overflow-hidden rounded-lg bg-hover"
        >
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: width(month.paid) }}
            transition={GROW}
            className={cn('block rounded-md', FILL[tone])}
          />
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: width(month.scheduled) }}
            transition={{ ...GROW, delay: 0.1 }}
            className={cn('hatch block rounded-md', HATCH[tone])}
          />
        </div>
        {used > 1 ? (
          <Marker position={width(monthly)} label={t('budget.limit')} />
        ) : (
          <Marker
            position={width((monthly * warnAt) / 100)}
            label={t('budget.alertAt', { percent: percent(warnAt / 100) })}
          />
        )}
      </div>

      <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-line pt-5 sm:gap-4">
        <Part swatch={FILL[tone]} label={t('budget.paid')} value={money(month.paid)} />
        <Part swatch={cn('hatch', HATCH[tone])} label={t('budget.scheduled')} value={money(month.scheduled)} />
        <Part
          swatch={left >= 0 ? 'bg-line-strong' : 'bg-danger'}
          label={t(left >= 0 ? 'budget.remaining' : 'budget.overBy')}
          value={money(Math.abs(left))}
          strong
        />
      </dl>
    </Card>
  );
}

const Marker = ({ position, label }: { position: string; label: string }) => (
  <span className="absolute -top-1.5 flex w-0 flex-col items-center" style={{ left: position }}>
    <span className="h-10 border-l-2 border-dashed border-ink/60" />
    <span className="mt-1 text-xs whitespace-nowrap text-muted">{label}</span>
  </span>
);

const Part = ({
  swatch,
  label,
  value,
  strong,
}: {
  swatch: string;
  label: ReactNode;
  value: string;
  strong?: boolean;
}) => (
  <div>
    <dt className="flex items-baseline gap-1.5 text-[0.8125rem] text-muted sm:gap-2 sm:text-sm">
      <span aria-hidden className={cn('size-2.5 rounded-[3px]', swatch)} />
      {label}
    </dt>
    <dd className={cn('mt-1 tracking-tight sm:text-lg', strong ? 'font-semibold' : 'font-medium')}>{value}</dd>
  </div>
);
