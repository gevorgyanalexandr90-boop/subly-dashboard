import { nextPaymentDate } from '@/lib/billing';
import { toISO } from '@/lib/dates';
import type { ISODate, Subscription, SubscriptionDraft, SubscriptionStatus } from '@/types';

const isStopped = (status: SubscriptionStatus) => status === 'paused' || status === 'cancelled';

export function createSubscription(draft: SubscriptionDraft, today: Date): Subscription {
  return {
    ...draft,
    id: crypto.randomUUID?.() ?? `sub-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
    endedOn: isStopped(draft.status) ? toISO(today) : undefined,
    priceHistory: [{ from: draft.startedOn, amount: draft.price }],
  };
}

/** Moves a subscription to a new status and records when billing stopped or resumed. */
export function withStatus(subscription: Subscription, status: SubscriptionStatus, today: Date): Subscription {
  const now = toISO(today);
  if (isStopped(status)) {
    return { ...subscription, status, endedOn: subscription.endedOn ?? now };
  }
  const gaps = subscription.endedOn
    ? [...(subscription.gaps ?? []), { from: subscription.endedOn, to: now }]
    : subscription.gaps;
  return { ...subscription, status, endedOn: undefined, gaps };
}

/** Applies form edits. A new price starts today, so past payments keep the old one. */
export function applyEdits(existing: Subscription, draft: SubscriptionDraft, today: Date): Subscription {
  const next = nextPaymentDate(existing, today);
  // The form shows the next payment. If it was not changed, keep the original
  // anchor: a plan billed on the 31st would otherwise move to the 28th in February.
  const billingDate = next && toISO(next) === draft.billingDate ? existing.billingDate : draft.billingDate;
  const updated = withStatus({ ...existing, ...draft, billingDate, status: existing.status }, draft.status, today);
  if (draft.currency !== existing.currency) {
    updated.priceHistory = [{ from: draft.startedOn, amount: draft.price }];
  } else if (draft.price !== existing.price) {
    updated.priceHistory = appendPrice(existing, draft.price, toISO(today));
  }
  return updated;
}

function appendPrice(subscription: Subscription, amount: number, from: ISODate) {
  const earlier = subscription.priceHistory.filter((point) => point.from < from);
  return earlier.length > 0 ? [...earlier, { from, amount }] : [{ from: subscription.startedOn, amount }];
}

export type SortKey = 'nextPayment' | 'priceHigh' | 'priceLow' | 'name';
