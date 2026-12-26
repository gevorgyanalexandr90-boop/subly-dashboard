import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Badge } from '@/components/ui/Badge';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';
import type { Charge } from '@/types';

/** Payments on one day. Each opens its subscription. */
export function ChargeList({ charges, showStatus }: { charges: Charge[]; showStatus?: boolean }) {
  const { convert, money } = useApp();
  const { t } = useI18n();
  const { openDetails } = useSubscriptionActions();

  return (
    <ul>
      {charges.map((charge) => {
        const { subscription } = charge;
        return (
          <li key={charge.id}>
            <button
              type="button"
              onClick={() => openDetails(subscription)}
              className="-mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-hover"
            >
              <ServiceLogo service={subscription} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{subscription.name}</span>
                <span className="block truncate text-[0.8125rem] text-muted">{t(`cycle.${subscription.cycle}`)}</span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="text-sm font-medium tnum">{money(convert(charge.amount, subscription.currency))}</span>
                {showStatus && (
                  <Badge tone={charge.paid ? 'success' : 'primary'}>
                    {t(charge.paid ? 'calendar.paid' : 'calendar.scheduled')}
                  </Badge>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
