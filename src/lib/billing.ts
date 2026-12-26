import { addDays, addMonths, daysBetween, fromISO, toISO } from '@/lib/dates';
import type { BillingCycle, Charge, Subscription } from '@/types';

/**
 * The billing engine. Every charge, past or future, is derived from one known
 * billing date plus the cycle, so editing a subscription updates every page.
 */

const CYCLE_MONTHS: Record<Exclude<BillingCycle, 'weekly'>, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

const AVERAGE_CYCLE_DAYS: Record<BillingCycle, number> = {
  weekly: 7,
  monthly: 30.44,
  quarterly: 91.31,
  yearly: 365.25,
};

export const PAYMENTS_PER_YEAR: Record<BillingCycle, number> = {
  weekly: 52,
  monthly: 12,
  quarterly: 4,
  yearly: 1,
};

/** The billing date `n` cycles away. Counting from the anchor avoids month-end drift. */
export function occurrence(anchor: Date, cycle: BillingCycle, n: number): Date {
  return cycle === 'weekly' ? addDays(anchor, n * 7) : addMonths(anchor, n * CYCLE_MONTHS[cycle]);
}

export function billingDatesBetween(anchor: Date, cycle: BillingCycle, from: Date, to: Date): Date[] {
  const dates: Date[] = [];
  let n = Math.floor(daysBetween(anchor, from) / AVERAGE_CYCLE_DAYS[cycle]) - 1;
  for (let date = occurrence(anchor, cycle, n); date <= to; date = occurrence(anchor, cycle, ++n)) {
    if (date >= from) dates.push(date);
  }
  return dates;
}

export function priceOn(subscription: Subscription, date: Date): number {
  const iso = toISO(date);
  const { priceHistory, price } = subscription;
  if (priceHistory.length === 0) return price;
  let amount = priceHistory[0].amount;
  for (const point of priceHistory) {
    if (point.from <= iso) amount = point.amount;
  }
  return amount;
}

/** True when the subscription was running, and not in a trial, on the given day. */
export function wasRunningOn(subscription: Subscription, date: Date): boolean {
  const iso = toISO(date);
  if (subscription.status === 'trial' || subscription.startedOn > iso) return false;
  if (subscription.endedOn && subscription.endedOn <= iso) return false;
  return !isInGap(subscription, iso);
}

const isInGap = (subscription: Subscription, iso: string) =>
  (subscription.gaps ?? []).some((gap) => iso >= gap.from && iso < gap.to);

/** All charges in the inclusive range, oldest first. */
export function chargesBetween(subscription: Subscription, from: Date, to: Date, today: Date): Charge[] {
  const anchor = fromISO(subscription.billingDate);
  // A trial has no charges until its first billing date.
  const firstCharge = subscription.status === 'trial' ? anchor : fromISO(subscription.startedOn);
  const start = from > firstCharge ? from : firstCharge;
  const end = subscription.endedOn ? addDays(fromISO(subscription.endedOn), -1) : to;

  return (
    billingDatesBetween(anchor, subscription.cycle, start, end < to ? end : to)
      // With a billing date ahead of us, nothing else is due until then.
      .filter((date) => !isInGap(subscription, toISO(date)) && !(date > today && date < anchor))
      .map((date) => ({
        id: `${subscription.id}:${toISO(date)}`,
        subscription,
        date,
        amount: priceOn(subscription, date),
        // A payment due today still counts as upcoming, unless the next one is already known.
        paid: date < today || (anchor > today && date < anchor),
      }))
  );
}

export function allChargesBetween(subscriptions: Subscription[], from: Date, to: Date, today: Date): Charge[] {
  return subscriptions
    .flatMap((subscription) => chargesBetween(subscription, from, to, today))
    .sort((a, b) => a.date.getTime() - b.date.getTime() || b.amount - a.amount);
}

export const isBilling = (subscription: Subscription) =>
  subscription.status === 'active' || subscription.status === 'trial';

/** The next billing date on or after today, or null when nothing is scheduled. */
export function nextPaymentDate(subscription: Subscription, today: Date): Date | null {
  if (!isBilling(subscription)) return null;
  const anchor = fromISO(subscription.billingDate);
  if (anchor >= today) return anchor;
  const horizon = addDays(today, AVERAGE_CYCLE_DAYS[subscription.cycle] + 40);
  return billingDatesBetween(anchor, subscription.cycle, today, horizon)[0] ?? null;
}

/** Price averaged to one month, so yearly and weekly plans can be compared. */
export function monthlyCost(subscription: Subscription, price = subscription.price): number {
  return (price * PAYMENTS_PER_YEAR[subscription.cycle]) / 12;
}

/** How far through the current billing cycle we are, from 0 to 1. */
export function cycleProgress(subscription: Subscription, today: Date): number {
  const next = nextPaymentDate(subscription, today);
  if (!next) return 0;
  const previous =
    subscription.status === 'trial' ? fromISO(subscription.startedOn) : occurrence(next, subscription.cycle, -1);
  const length = daysBetween(previous, next);
  if (length <= 0) return 1;
  return Math.min(1, Math.max(0, daysBetween(previous, today) / length));
}

/** Turns trials whose first billing date has passed into active subscriptions. */
export function settleTrials(subscriptions: Subscription[], today: Date): Subscription[] {
  return subscriptions.map((subscription) =>
    subscription.status === 'trial' && fromISO(subscription.billingDate) < today
      ? { ...subscription, status: 'active', startedOn: subscription.billingDate }
      : subscription,
  );
}
