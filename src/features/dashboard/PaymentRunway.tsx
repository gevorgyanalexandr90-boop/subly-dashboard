import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useI18n } from '@/i18n';
import { sumCharges, upcomingCharges } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { addDays, daysBetween } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Charge } from '@/types';

export const RUNWAY_DAYS = 30;

interface PaymentRunwayProps {
  /** "hero" is the oversized version at the top of the landing page. */
  variant?: 'card' | 'hero';
}

/**
 * The next 30 days as a runway: each payment stands on its billing day,
 * and the bar above the logo is as tall as the price.
 */
export function PaymentRunway({ variant = 'card' }: PaymentRunwayProps) {
  const { state, today, convert, money } = useApp();
  const { t, tn, date, relativeDay } = useI18n();
  const { openDetails } = useSubscriptionActions();
  const [focused, setFocused] = useState<Charge | null>(null);
  const hero = variant === 'hero';
  const barHeight = hero ? 190 : 104;

  const charges = useMemo(() => upcomingCharges(state.subscriptions, today, RUNWAY_DAYS), [state.subscriptions, today]);
  const total = sumCharges(charges, convert);
  const amountOf = (charge: Charge) => convert(charge.amount, charge.subscription.currency);

  const days = Array.from({ length: RUNWAY_DAYS + 1 }, (_, offset) => {
    const day = addDays(today, offset);
    const due = charges.filter((charge) => daysBetween(today, charge.date) === offset);
    return { day, offset, due, amount: due.reduce((sum, charge) => sum + amountOf(charge), 0) };
  });
  const highest = Math.max(...days.map((d) => d.amount), 1);

  /** Long labels, such as yen amounts, only show where the neighboring days are free. */
  const labelFits = (offset: number, label: string) =>
    label.length <= 4 || (!days[offset - 1]?.due.length && !days[offset + 1]?.due.length);

  return (
    <div>
      <div
        className={cn(
          'flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1',
          hero ? 'mx-auto max-w-[1240px] px-5 sm:px-8' : 'mb-2',
        )}
      >
        <h2 className={hero ? 'text-lg font-semibold' : 'text-base font-semibold'}>{t('runway.title')}</h2>
        <p className="min-h-6 text-sm text-muted" aria-live="polite">
          {focused ? (
            <>
              <span className="font-medium text-ink">{focused.subscription.name}</span> {money(amountOf(focused))},{' '}
              {date(focused.date)} ({relativeDay(daysBetween(today, focused.date)).toLowerCase()})
            </>
          ) : (
            <>
              <span className="font-medium text-ink">{money(total)}</span> {tn('runway.across', charges.length)}
            </>
          )}
        </p>
      </div>

      <div className={cn('no-scrollbar overflow-x-auto', hero ? 'px-5 sm:px-8' : '-mx-5 px-5 sm:-mx-6 sm:px-6')}>
        <ol className={cn('flex items-end', hero ? 'mx-auto min-w-[1180px] max-w-[1480px]' : 'min-w-[868px]')}>
          {days.map(({ day, offset, due, amount }) => {
            const label = money(amount, { whole: true });
            const active = due.some((charge) => charge === focused);
            const newMonth = offset === 0 || day.getDate() === 1;
            return (
              <li key={offset} className="flex min-w-0 flex-1 flex-col items-center">
                <div
                  className="flex flex-col items-center justify-end"
                  style={{ height: barHeight + (hero ? 84 : 60) }}
                >
                  {due.length > 0 && (
                    <>
                      {labelFits(offset, label) && (
                        <motion.span
                          initial={hero ? { opacity: 0 } : false}
                          animate={{ opacity: 1 }}
                          transition={{ delay: hero ? 0.55 + offset * 0.025 : 0 }}
                          className={cn(
                            'mb-1.5',
                            hero ? 'text-[0.9375rem] font-medium' : 'text-xs',
                            active ? 'text-ink' : hero ? 'text-ink' : 'text-muted',
                          )}
                        >
                          {label}
                        </motion.span>
                      )}
                      <motion.span
                        aria-hidden
                        initial={{ height: 0 }}
                        animate={{ height: Math.max(5, (amount / highest) * barHeight) }}
                        transition={{
                          duration: 0.6,
                          delay: hero ? 0.3 + offset * 0.025 : offset * 0.01,
                          ease: [0.2, 0.8, 0.2, 1],
                        }}
                        className={cn(
                          'mb-2 block rounded-full transition-colors',
                          hero ? 'w-2.5' : 'w-2',
                          due.every((charge) => charge.subscription.status === 'trial') ? 'bg-secondary' : 'bg-primary',
                          focused && !active && 'opacity-35',
                        )}
                      />
                      {due.map((charge) => (
                        <motion.button
                          key={charge.id}
                          type="button"
                          initial={hero ? { opacity: 0, y: -28 } : false}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -3 }}
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 24,
                            delay: hero ? 0.15 + offset * 0.025 : 0,
                          }}
                          onHoverStart={() => setFocused(charge)}
                          onHoverEnd={() => setFocused(null)}
                          onFocus={() => setFocused(charge)}
                          onBlur={() => setFocused(null)}
                          onClick={() => openDetails(charge.subscription)}
                          aria-label={`${charge.subscription.name}, ${money(amountOf(charge))}, ${date(charge.date)}`}
                          className="mb-1 rounded-xl"
                        >
                          <ServiceLogo
                            service={charge.subscription}
                            size={hero ? 'md' : 'xs'}
                            className={hero ? 'max-xl:size-9' : 'size-7'}
                          />
                        </motion.button>
                      ))}
                    </>
                  )}
                </div>
                <div className="relative w-full border-t border-line-strong pt-2 text-center">
                  {offset === 0 && (
                    <span
                      aria-hidden
                      className="absolute -top-[5px] left-1/2 size-[9px] -translate-x-1/2 rounded-full bg-secondary ring-4 ring-secondary-soft"
                    />
                  )}
                  <span
                    className={cn(
                      'block',
                      hero ? 'text-sm' : 'text-xs',
                      due.length > 0 || offset === 0 ? 'font-medium text-ink' : 'text-muted',
                      due.length === 0 && offset % 2 === 1 && !newMonth && 'opacity-45',
                    )}
                  >
                    {day.getDate()}
                  </span>
                  <span className={cn('block h-4 text-muted', hero ? 'text-[0.8125rem]' : 'text-xs')}>
                    {newMonth ? date(day, 'monthShort') : ''}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
