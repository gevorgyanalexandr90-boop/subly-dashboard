import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { StatusBadge } from '@/components/ui/Badge';
import { Meter } from '@/components/ui/Meter';
import { useI18n } from '@/i18n';
import { cycleProgress, isBilling, nextPaymentDate } from '@/lib/billing';
import { cn } from '@/lib/cn';
import { daysBetween, fromISO } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';
import { SubscriptionMenu } from './SubscriptionMenu';
import { useSubscriptionActions } from './SubscriptionModals';

export function SubscriptionCard({ subscription }: { subscription: Subscription }) {
  const { today, convert, money } = useApp();
  const { t, date, relativeDay } = useI18n();
  const { openDetails } = useSubscriptionActions();
  const next = nextPaymentDate(subscription, today);
  const stopped = !isBilling(subscription);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition-[border-color,translate] duration-200 has-[[aria-expanded=true]]:z-10 hover:-translate-y-0.5 hover:border-primary/55">
      <div className="flex items-start justify-between gap-3">
        <ServiceLogo
          service={subscription}
          size="md"
          className={cn('transition-transform duration-200 group-hover:scale-105', stopped && 'opacity-60 grayscale')}
        />
        <div className="relative z-10 -mt-1 -mr-2 flex items-center gap-1">
          <StatusBadge status={subscription.status} />
          <SubscriptionMenu subscription={subscription} />
        </div>
      </div>

      <h3 className="mt-4 text-base font-semibold">
        <button
          type="button"
          onClick={() => openDetails(subscription)}
          className="text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary"
        >
          {subscription.name}
        </button>
      </h3>
      <p className="text-sm text-muted">{t(`category.${subscription.category}`)}</p>

      <p className="mt-5">
        <span className="text-2xl font-semibold tracking-[-0.03em]">
          {money(convert(subscription.price, subscription.currency))}
        </span>
        <span className="ml-1.5 text-sm text-muted">{t(`per.${subscription.cycle}`)}</span>
      </p>

      <div className="mt-auto pt-5">
        {next ? (
          <>
            <Meter value={cycleProgress(subscription, today)} label={t('card.cycle')} className="h-1.5" />
            <p className="mt-2.5 flex justify-between gap-2 text-sm">
              <span className="text-muted">
                {t(subscription.status === 'trial' ? 'card.trialEnds' : 'card.next', { date: date(next) })}
              </span>
              <span className="font-medium">{relativeDay(daysBetween(today, next))}</span>
            </p>
          </>
        ) : (
          <p className="border-t border-line pt-3.5 text-sm text-muted">
            {subscription.endedOn &&
              t(subscription.status === 'paused' ? 'card.pausedOn' : 'card.cancelledOn', {
                date: date(fromISO(subscription.endedOn), 'medium'),
              })}
          </p>
        )}
      </div>
    </article>
  );
}
