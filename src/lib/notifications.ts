import type { I18n } from '@/i18n';
import { costEvents, totalForMonth, type Convert } from '@/lib/analytics';
import { nextPaymentDate } from '@/lib/billing';
import { addDays, daysBetween, toISO } from '@/lib/dates';
import type { AppState, Subscription } from '@/types';

export type NotificationKind = 'budget' | 'trial' | 'upcoming' | 'renewal' | 'price';

export interface AppNotification {
  /** Stable for the event it describes, so read and dismissed states survive a reload. */
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  subscription?: Subscription;
  read: boolean;
}

const RENEWAL_WINDOW_DAYS = 30;
const TRIAL_WINDOW_DAYS = 7;
const PRICE_CHANGE_WINDOW_DAYS = 100;

interface Context {
  state: AppState;
  today: Date;
  convert: Convert;
  money: (amount: number) => string;
  i18n: I18n;
}

/** Derives every notification from the current data and the user's preferences. */
export function buildNotifications({ state, today, convert, money, i18n }: Context): AppNotification[] {
  const { subscriptions, settings, budget, notifications } = state;
  const prefs = settings.notifications;
  const { t, date, relativeDay } = i18n;
  const list: Omit<AppNotification, 'read'>[] = [];

  if (prefs.budget && budget.monthly > 0) {
    const { total } = totalForMonth(subscriptions, today, today, convert);
    const used = total / budget.monthly;
    const month = toISO(today).slice(0, 7);
    if (used > 1) {
      list.push({
        id: `budget:over:${month}`,
        kind: 'budget',
        title: t('notify.overBudget'),
        body: t('notify.overBudgetBody', {
          month: date(today, 'month'),
          amount: money(total - budget.monthly),
          budget: money(budget.monthly),
        }),
      });
    } else if (used * 100 >= budget.warnAt) {
      list.push({
        id: `budget:near:${month}`,
        kind: 'budget',
        title: t('notify.nearBudget', { percent: i18n.percent(used) }),
        body: t('notify.nearBudgetBody', { month: date(today, 'month'), left: money(budget.monthly - total) }),
      });
    }
  }

  const scheduled = subscriptions
    .map((subscription) => ({ subscription, next: nextPaymentDate(subscription, today) }))
    .filter((entry): entry is { subscription: Subscription; next: Date } => entry.next !== null)
    .sort((a, b) => a.next.getTime() - b.next.getTime());

  for (const { subscription, next } of scheduled) {
    const days = daysBetween(today, next);
    const amount = money(convert(subscription.price, subscription.currency));
    const variables = { name: subscription.name, amount, date: date(next), when: relativeDay(days).toLowerCase() };
    const key = `${subscription.id}:${toISO(next)}`;

    if (subscription.status === 'trial') {
      if (prefs.trials && days <= TRIAL_WINDOW_DAYS) {
        list.push({
          id: `trial:${key}`,
          kind: 'trial',
          subscription,
          title: t('notify.trial', variables),
          body: t('notify.trialBody', variables),
        });
      }
    } else if (prefs.upcoming && days <= prefs.leadDays) {
      list.push({
        id: `upcoming:${key}`,
        kind: 'upcoming',
        subscription,
        title: t('notify.upcoming', variables),
        body: t('notify.upcomingBody', { ...variables, method: subscription.paymentMethod }),
      });
    } else if (prefs.renewals && subscription.cycle === 'yearly' && days <= RENEWAL_WINDOW_DAYS) {
      list.push({
        id: `renewal:${key}`,
        kind: 'renewal',
        subscription,
        title: t('notify.renewal', variables),
        body: t('notify.renewalBody', variables),
      });
    }
  }

  if (prefs.priceChanges) {
    for (const event of costEvents(subscriptions, addDays(today, -PRICE_CHANGE_WINDOW_DAYS), today)) {
      if (event.type !== 'increase' || event.from === undefined || event.to === undefined) continue;
      const { subscription } = event;
      const from = money(convert(event.from, subscription.currency));
      const to = money(convert(event.to, subscription.currency));
      list.push({
        id: `price:${subscription.id}:${toISO(event.date)}`,
        kind: 'price',
        subscription,
        title: t('notify.price', { name: subscription.name }),
        body: t('notify.priceBody', { from, to, date: date(event.date) }),
      });
    }
  }

  const read = new Set(notifications.read);
  const dismissed = new Set(notifications.dismissed);
  return list.filter((item) => !dismissed.has(item.id)).map((item) => ({ ...item, read: read.has(item.id) }));
}
