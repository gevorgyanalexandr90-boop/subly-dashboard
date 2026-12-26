import { ReceiptText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useI18n } from '@/i18n';
import { recentCharges } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';

const SHORT = 7;
const LONG = 20;

export function RecentTransactions({ className }: { className?: string }) {
  const { state, today, convert, money } = useApp();
  const { t, date } = useI18n();
  const { openDetails } = useSubscriptionActions();
  const [expanded, setExpanded] = useState(false);

  const charges = useMemo(() => recentCharges(state.subscriptions, today, LONG), [state.subscriptions, today]);
  const visible = expanded ? charges : charges.slice(0, SHORT);

  return (
    <Card className={className}>
      <CardHeader
        title={t('transactions.title')}
        className="mb-2"
        actions={
          charges.length > SHORT && (
            <Button
              size="sm"
              variant="ghost"
              className="-my-1.5 text-primary-ink"
              onClick={() => setExpanded((v) => !v)}
            >
              {t(expanded ? 'common.showLess' : 'common.showMore')}
            </Button>
          )
        }
      />
      {charges.length === 0 ? (
        <EmptyState
          compact
          icon={ReceiptText}
          title={t('transactions.empty')}
          description={t('transactions.emptyBody')}
        />
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((charge) => (
            <li key={charge.id}>
              <button
                type="button"
                onClick={() => openDetails(charge.subscription)}
                className="-mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-hover"
              >
                <ServiceLogo service={charge.subscription} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{charge.subscription.name}</span>
                  <span className="block truncate text-[0.8125rem] text-muted">
                    {t(`category.${charge.subscription.category}`)}
                  </span>
                </span>
                <span className="hidden w-36 truncate text-sm text-muted md:block">
                  {charge.subscription.paymentMethod}
                </span>
                <span className="text-right">
                  <span className="block text-sm font-medium tnum">
                    {money(convert(charge.amount, charge.subscription.currency))}
                  </span>
                  <span className="block text-[0.8125rem] text-muted">{date(charge.date)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
