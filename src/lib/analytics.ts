import { CATEGORY_IDS } from '@/data/categories';
import { allChargesBetween, isBilling, monthlyCost, priceOn, wasRunningOn } from '@/lib/billing';
import { addDays, addMonths, endOfMonth, fromISO, startOfMonth } from '@/lib/dates';
import type { CategoryId, Charge, CurrencyCode, Subscription } from '@/types';

/** Converts an amount into the display currency. */
export type Convert = (amount: number, from: CurrencyCode) => number;

export interface MonthTotal {
  month: Date;
  total: number;
  paid: number;
  scheduled: number;
  byCategory: Record<CategoryId, number>;
}

export interface CategoryTotal {
  category: CategoryId;
  total: number;
  share: number;
}

const emptyCategories = () => Object.fromEntries(CATEGORY_IDS.map((id) => [id, 0])) as Record<CategoryId, number>;

export function sumCharges(charges: Charge[], convert: Convert): number {
  return charges.reduce((sum, charge) => sum + convert(charge.amount, charge.subscription.currency), 0);
}

export function totalForMonth(subscriptions: Subscription[], month: Date, today: Date, convert: Convert): MonthTotal {
  const result: MonthTotal = {
    month: startOfMonth(month),
    total: 0,
    paid: 0,
    scheduled: 0,
    byCategory: emptyCategories(),
  };
  for (const charge of allChargesBetween(subscriptions, startOfMonth(month), endOfMonth(month), today)) {
    const amount = convert(charge.amount, charge.subscription.currency);
    result.total += amount;
    result[charge.paid ? 'paid' : 'scheduled'] += amount;
    result.byCategory[charge.subscription.category] += amount;
  }
  return result;
}

/** Totals for `count` months ending with the month that contains `end`. */
export function monthlyTotals(
  subscriptions: Subscription[],
  end: Date,
  count: number,
  today: Date,
  convert: Convert,
): MonthTotal[] {
  return Array.from({ length: count }, (_, i) =>
    totalForMonth(subscriptions, addMonths(startOfMonth(end), i - count + 1), today, convert),
  );
}

export interface YearTotal {
  year: number;
  paid: number;
  scheduled: number;
  total: number;
}

export function yearlyTotals(subscriptions: Subscription[], today: Date, years: number, convert: Convert): YearTotal[] {
  const thisYear = today.getFullYear();
  return Array.from({ length: years + 1 }, (_, i) => {
    const year = thisYear - years + 1 + i;
    const charges = allChargesBetween(subscriptions, new Date(year, 0, 1), new Date(year, 11, 31), today);
    const paid = sumCharges(
      charges.filter((c) => c.paid),
      convert,
    );
    const scheduled = sumCharges(
      charges.filter((c) => !c.paid),
      convert,
    );
    return { year, paid, scheduled, total: paid + scheduled };
  }).filter((entry) => entry.total > 0);
}

/** Current monthly cost of everything being billed, with yearly plans averaged out. */
export function monthlyRunRate(subscriptions: Subscription[], convert: Convert): number {
  return subscriptions
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => sum + convert(monthlyCost(s), s.currency), 0);
}

/** What the monthly cost was on a past date, using the prices at the time. */
export function runRateOn(subscriptions: Subscription[], date: Date, convert: Convert): number {
  return subscriptions
    .filter((s) => wasRunningOn(s, date))
    .reduce((sum, s) => sum + convert(monthlyCost(s, priceOn(s, date)), s.currency), 0);
}

export function categoryShares(subscriptions: Subscription[], convert: Convert): CategoryTotal[] {
  const totals = emptyCategories();
  for (const s of subscriptions) {
    if (s.status === 'active') totals[s.category] += convert(monthlyCost(s), s.currency);
  }
  return toShares(totals);
}

export function toShares(totals: Record<CategoryId, number>): CategoryTotal[] {
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  return CATEGORY_IDS.map((category) => ({
    category,
    total: totals[category],
    share: sum > 0 ? totals[category] / sum : 0,
  }))
    .filter((entry) => entry.total > 0)
    .sort((a, b) => b.total - a.total);
}

export interface CostEvent {
  type: 'started' | 'ended' | 'increase' | 'decrease';
  subscription: Subscription;
  date: Date;
  from?: number;
  to?: number;
}

/** Everything that changed the monthly cost inside the range. */
export function costEvents(subscriptions: Subscription[], from: Date, to: Date): CostEvent[] {
  const inRange = (date: Date) => date >= from && date <= to;
  const events: CostEvent[] = [];
  for (const subscription of subscriptions) {
    const started = fromISO(subscription.startedOn);
    if (subscription.status !== 'trial' && inRange(started)) {
      events.push({ type: 'started', subscription, date: started });
    }
    if (subscription.endedOn && inRange(fromISO(subscription.endedOn))) {
      events.push({ type: 'ended', subscription, date: fromISO(subscription.endedOn) });
    }
    subscription.priceHistory.slice(1).forEach((point, i) => {
      const previous = subscription.priceHistory[i].amount;
      const date = fromISO(point.from);
      if (point.amount !== previous && inRange(date)) {
        events.push({
          type: point.amount > previous ? 'increase' : 'decrease',
          subscription,
          date,
          from: previous,
          to: point.amount,
        });
      }
    });
  }
  return events.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export interface TrendPoint {
  month: Date;
  cost: number;
  events: CostEvent[];
}

/** Monthly cost at the end of each month, with the events that moved it. */
export function costTrend(subscriptions: Subscription[], today: Date, months: number, convert: Convert): TrendPoint[] {
  return Array.from({ length: months }, (_, i) => {
    const month = addMonths(startOfMonth(today), i - months + 1);
    const monthEnd = endOfMonth(month);
    const asOf = monthEnd < today ? monthEnd : today;
    return {
      month,
      cost: runRateOn(subscriptions, asOf, convert),
      events: costEvents(subscriptions, month, asOf),
    };
  });
}

export function upcomingCharges(subscriptions: Subscription[], today: Date, days: number): Charge[] {
  return allChargesBetween(subscriptions.filter(isBilling), today, addDays(today, days), today).filter(
    (charge) => !charge.paid,
  );
}

/** Most recent first. */
export function recentCharges(subscriptions: Subscription[], today: Date, count: number): Charge[] {
  return allChargesBetween(subscriptions, addMonths(today, -12), today, today)
    .filter((charge) => charge.paid)
    .reverse()
    .slice(0, count);
}
