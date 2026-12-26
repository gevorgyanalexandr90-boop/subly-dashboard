import { Pause, Pencil, Play, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Overlay';
import { useLastValue } from '@/hooks/useLastValue';
import { useI18n } from '@/i18n';
import { chargesBetween, isBilling, monthlyCost, PAYMENTS_PER_YEAR } from '@/lib/billing';
import { addMonths, daysBetween, fromISO } from '@/lib/dates';
import { sumCharges } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { Charge, Subscription } from '@/types';
import { useSubscriptionActions } from './SubscriptionModals';

interface SubscriptionDetailsProps {
  subscription: Subscription | null;
  onClose: () => void;
}

export function SubscriptionDetails({ subscription, onClose }: SubscriptionDetailsProps) {
  const { t } = useI18n();
  const actions = useSubscriptionActions();
  const shown = useLastValue(subscription);

  return (
    <Drawer
      open={subscription !== null}
      onClose={onClose}
      title={
        shown && (
          <div className="flex items-center gap-3.5">
            <ServiceLogo service={shown} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold">{shown.name}</h2>
              <p className="text-sm text-muted">{t(`category.${shown.category}`)}</p>
            </div>
          </div>
        )
      }
      footer={
        shown && (
          <>
            <Button className="flex-1" icon={<Pencil className="size-4" />} onClick={() => actions.edit(shown)}>
              {t('common.edit')}
            </Button>
            {isBilling(shown) ? (
              <Button
                variant="secondary"
                className="flex-1"
                icon={<Pause className="size-4" />}
                onClick={() => actions.setStatus(shown, 'paused')}
              >
                {t('action.pause')}
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="flex-1"
                icon={<Play className="size-4" />}
                onClick={() => actions.setStatus(shown, 'active')}
              >
                {t('action.resume')}
              </Button>
            )}
            <Button
              variant="danger"
              aria-label={t('common.delete')}
              icon={<Trash2 className="size-4" />}
              onClick={() => actions.confirmDelete(shown)}
            />
          </>
        )
      }
    >
      {shown && <DetailsBody subscription={shown} />}
    </Drawer>
  );
}

function DetailsBody({ subscription }: { subscription: Subscription }) {
  const { today, convert, money } = useApp();
  const { t, date, relativeDay } = useI18n();

  const toDisplay = (amount: number) => convert(amount, subscription.currency);
  const history = chargesBetween(subscription, fromISO(subscription.startedOn), today, today)
    .filter((charge) => charge.paid)
    .reverse();
  const upcoming = chargesBetween(subscription, today, addMonths(today, 37), today)
    .filter((charge) => !charge.paid)
    .slice(0, 3);
  const monthly = toDisplay(monthlyCost(subscription));

  return (
    <div className="space-y-7">
      <div className="flex items-end justify-between gap-4 border-b border-line pb-5">
        <p>
          <span className="text-3xl font-semibold tracking-tight">{money(toDisplay(subscription.price))}</span>
          <span className="ml-1.5 text-muted">{t(`per.${subscription.cycle}`)}</span>
        </p>
        <StatusBadge status={subscription.status} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
        <Fact label={t('details.monthlyAverage')}>{money(monthly)}</Fact>
        <Fact label={t('details.perYear')}>
          {money(toDisplay(subscription.price * PAYMENTS_PER_YEAR[subscription.cycle]))}
        </Fact>
        <Fact label={t('details.paidSoFar')}>{money(sumCharges(history, convert))}</Fact>
        <Fact label={t('details.since')}>{date(fromISO(subscription.startedOn), 'medium')}</Fact>
        <Fact label={t('form.paymentMethod')}>{subscription.paymentMethod || t('common.notSet')}</Fact>
        {subscription.endedOn && (
          <Fact label={t(subscription.status === 'paused' ? 'details.pausedOn' : 'details.cancelledOn')}>
            {date(fromISO(subscription.endedOn), 'medium')}
          </Fact>
        )}
      </dl>

      {subscription.notes && <p className="rounded-xl bg-inset px-4 py-3 text-sm">{subscription.notes}</p>}

      {upcoming.length > 0 && (
        <Section title={t('details.upcoming')}>
          {upcoming.map((charge) => (
            <ChargeRow key={charge.id} charge={charge} note={relativeDay(daysBetween(today, charge.date))} />
          ))}
        </Section>
      )}

      {subscription.priceHistory.length > 1 && (
        <Section title={t('details.priceHistory')}>
          {subscription.priceHistory.toReversed().map((point, i, list) => {
            const previous = list[i + 1];
            const change = previous ? point.amount - previous.amount : 0;
            return (
              <li key={point.from} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-muted">{t('details.from', { date: date(fromISO(point.from), 'medium') })}</span>
                <span className="flex items-center gap-2.5 tnum">
                  {change !== 0 && (
                    <span className={change > 0 ? 'text-warning-ink' : 'text-success-ink'}>
                      {change > 0 ? '+' : '−'}
                      {money(toDisplay(Math.abs(change)))}
                    </span>
                  )}
                  <span className="font-medium">{money(toDisplay(point.amount))}</span>
                </span>
              </li>
            );
          })}
        </Section>
      )}

      <Section title={t('details.payments')}>
        {history.length === 0 && <li className="py-2.5 text-sm text-muted">{t('details.noPayments')}</li>}
        {history.slice(0, 12).map((charge) => (
          <ChargeRow key={charge.id} charge={charge} />
        ))}
        {history.length > 12 && (
          <li className="py-2.5 text-sm text-muted">{t('details.earlier', { count: history.length - 12 })}</li>
        )}
      </Section>
    </div>
  );
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-muted">{label}</dt>
    <dd className="mt-0.5 font-medium">{children}</dd>
  </div>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="text-sm font-semibold">{title}</h3>
    <ul className="mt-1.5 divide-y divide-line">{children}</ul>
  </section>
);

function ChargeRow({ charge, note }: { charge: Charge; note?: string }) {
  const { convert, money } = useApp();
  const { date } = useI18n();
  return (
    <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span>
        {date(charge.date, 'medium')}
        {note && <span className="ml-2 text-muted">{note}</span>}
      </span>
      <span className="font-medium tnum">{money(convert(charge.amount, charge.subscription.currency))}</span>
    </li>
  );
}
