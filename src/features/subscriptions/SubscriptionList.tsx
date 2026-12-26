import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { StatusBadge } from '@/components/ui/Badge';
import { useI18n } from '@/i18n';
import { isBilling, nextPaymentDate } from '@/lib/billing';
import { cn } from '@/lib/cn';
import { daysBetween } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Subscription } from '@/types';
import { SubscriptionMenu } from './SubscriptionMenu';
import { useSubscriptionActions } from './SubscriptionModals';

/** Dense view. Columns drop away on small screens and their values move under the name. */
export function SubscriptionList({ subscriptions }: { subscriptions: Subscription[] }) {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-line bg-surface shadow-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted max-md:sr-only">
            <th scope="col" className="py-3.5 pl-5 font-medium">
              {t('list.service')}
            </th>
            <th scope="col" className="hidden py-3.5 font-medium xl:table-cell">
              {t('form.category')}
            </th>
            <th scope="col" className="py-3.5 font-medium">
              {t('form.status')}
            </th>
            <th scope="col" className="py-3.5 font-medium">
              {t('form.nextPayment')}
            </th>
            <th scope="col" className="py-3.5 pr-4 text-right font-medium">
              {t('form.price')}
            </th>
            <th scope="col" className="w-14">
              <span className="sr-only">{t('list.actions')}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => (
            <SubscriptionRow key={subscription.id} subscription={subscription} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubscriptionRow({ subscription }: { subscription: Subscription }) {
  const { today, convert, money } = useApp();
  const { t, date, relativeDay } = useI18n();
  const { openDetails } = useSubscriptionActions();
  const next = nextPaymentDate(subscription, today);

  return (
    <tr
      onClick={() => openDetails(subscription)}
      className="cursor-pointer border-t border-line transition-colors last:[&>td:first-child]:rounded-bl-2xl last:[&>td:last-child]:rounded-br-2xl hover:bg-hover"
    >
      <td className="py-3 pl-4 sm:pl-5">
        <div className="flex items-center gap-3.5">
          <ServiceLogo service={subscription} className={cn(!isBilling(subscription) && 'opacity-60 grayscale')} />
          <div className="min-w-0">
            <button type="button" className="rounded text-left font-medium">
              {subscription.name}
            </button>
            <p className="text-[0.8125rem] text-muted md:hidden">
              {next ? date(next) : t(`status.${subscription.status}`)}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden py-3 text-muted xl:table-cell">{t(`category.${subscription.category}`)}</td>
      <td className="hidden py-3 md:table-cell">
        <StatusBadge status={subscription.status} />
      </td>
      <td className="hidden py-3 md:table-cell">
        {next ? (
          <>
            <span className="block">{date(next)}</span>
            <span className="block text-[0.8125rem] text-muted">{relativeDay(daysBetween(today, next))}</span>
          </>
        ) : (
          <span className="text-muted">{t('list.none')}</span>
        )}
      </td>
      <td className="py-3 pr-1 text-right sm:pr-4">
        <span className="block font-medium tnum">{money(convert(subscription.price, subscription.currency))}</span>
        <span className="block text-[0.8125rem] text-muted">{t(`per.${subscription.cycle}`)}</span>
      </td>
      <td className="pr-2 sm:pr-3" onClick={(event) => event.stopPropagation()}>
        <SubscriptionMenu subscription={subscription} />
      </td>
    </tr>
  );
}
