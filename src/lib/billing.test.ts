import { describe, expect, it } from 'vitest';
import { createDemoState } from '@/data/demo';
import { categoryShares, monthlyRunRate, monthlyTotals, runRateOn, yearlyTotals } from '@/lib/analytics';
import { billingDatesBetween, chargesBetween, monthlyCost, nextPaymentDate, settleTrials } from '@/lib/billing';
import { addMonths, fromISO, monthGrid, toISO } from '@/lib/dates';
import { convertCurrency } from '@/lib/money';
import { applyEdits, withStatus } from '@/lib/subscriptions';
import type { Subscription } from '@/types';

const today = fromISO('2026-12-26');

const make = (patch: Partial<Subscription> = {}): Subscription => ({
  id: 'a',
  name: 'Test',
  category: 'other',
  price: 10,
  currency: 'USD',
  cycle: 'monthly',
  billingDate: '2026-12-31',
  startedOn: '2026-08-31',
  status: 'active',
  paymentMethod: '',
  priceHistory: [{ from: '2026-08-31', amount: 10 }],
  ...patch,
});

const dates = (list: { date: Date }[]) => list.map(({ date }) => toISO(date));
const usd = (amount: number, from: Subscription['currency']) => convertCurrency(amount, from, 'USD');

describe('billing dates', () => {
  it('clamps to short months without drifting', () => {
    expect(
      billingDatesBetween(fromISO('2027-01-31'), 'monthly', fromISO('2027-01-01'), fromISO('2027-04-30')).map(toISO),
    ).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  });

  it('handles leap-day yearly plans', () => {
    expect(
      billingDatesBetween(fromISO('2028-02-29'), 'yearly', fromISO('2026-01-01'), fromISO('2029-12-31')).map(toISO),
    ).toEqual(['2026-02-28', '2027-02-28', '2028-02-29', '2029-02-28']);
  });

  it('lists every date in a long range exactly once', () => {
    for (const [cycle, count] of [
      ['weekly', 522],
      ['monthly', 120],
      ['quarterly', 40],
      ['yearly', 10],
    ] as const) {
      const list = billingDatesBetween(fromISO('2026-06-15'), cycle, fromISO('2020-01-01'), fromISO('2029-12-31')).map(
        toISO,
      );
      expect(new Set(list).size).toBe(list.length);
      expect(Math.abs(list.length - count)).toBeLessThanOrEqual(1);
    }
  });

  it('finds the next payment, including one due today', () => {
    expect(toISO(nextPaymentDate(make(), today)!)).toBe('2026-12-31');
    expect(toISO(nextPaymentDate(make({ billingDate: '2026-10-26' }), today)!)).toBe('2026-12-26');
    expect(nextPaymentDate(make({ status: 'paused', endedOn: '2026-12-01' }), today)).toBeNull();
  });
});

describe('charges', () => {
  it('starts at the start date and marks past charges as paid', () => {
    const charges = chargesBetween(make(), fromISO('2026-01-01'), fromISO('2027-01-31'), today);
    expect(dates(charges)).toEqual([
      '2026-08-31',
      '2026-09-30',
      '2026-10-31',
      '2026-11-30',
      '2026-12-31',
      '2027-01-31',
    ]);
    expect(charges.map((c) => c.paid)).toEqual([true, true, true, true, false, false]);
  });

  it('treats the first payment as made when the next one is already known', () => {
    const added = make({ startedOn: '2026-12-26', billingDate: '2027-01-26' });
    expect(toISO(nextPaymentDate(added, today)!)).toBe('2027-01-26');
    const charges = chargesBetween(added, today, fromISO('2027-02-28'), today);
    expect(charges.map((c) => [toISO(c.date), c.paid])).toEqual([
      ['2026-12-26', true],
      ['2027-01-26', false],
      ['2027-02-26', false],
    ]);
  });

  it('uses the price that applied on each date', () => {
    const s = make({
      price: 12,
      priceHistory: [
        { from: '2026-08-31', amount: 10 },
        { from: '2026-10-15', amount: 12 },
      ],
    });
    expect(chargesBetween(s, fromISO('2026-01-01'), today, today).map((c) => c.amount)).toEqual([10, 10, 12, 12]);
  });

  it('does not charge during a trial', () => {
    const trial = make({ status: 'trial', billingDate: '2026-12-31', startedOn: '2026-12-17' });
    expect(dates(chargesBetween(trial, fromISO('2026-01-01'), fromISO('2027-01-31'), today))).toEqual([
      '2026-12-31',
      '2027-01-31',
    ]);
    expect(settleTrials([trial], fromISO('2027-01-02'))[0]).toMatchObject({
      status: 'active',
      startedOn: '2026-12-31',
    });
  });

  it('skips the months a subscription was paused', () => {
    const paused = withStatus(make(), 'paused', fromISO('2026-10-10'));
    const resumed = withStatus(paused, 'active', fromISO('2026-12-05'));
    expect(dates(chargesBetween(resumed, fromISO('2026-01-01'), fromISO('2027-01-31'), today))).toEqual([
      '2026-08-31',
      '2026-09-30',
      '2026-12-31',
      '2027-01-31',
    ]);
  });
});

describe('edits', () => {
  it('applies a new price from today and keeps the past', () => {
    const { id: _id, priceHistory: _history, ...draft } = make({ price: 15 });
    const edited = applyEdits(make(), draft, today);
    expect(edited.priceHistory).toEqual([
      { from: '2026-08-31', amount: 10 },
      { from: '2026-12-26', amount: 15 },
    ]);
    expect(chargesBetween(edited, fromISO('2026-11-01'), fromISO('2026-12-31'), today).map((c) => c.amount)).toEqual([
      10, 15,
    ]);
  });

  it('keeps the month-end anchor when the next payment is left unchanged', () => {
    const { id: _id, priceHistory: _history, ...draft } = make({ billingDate: '2027-02-28', notes: 'New note' });
    expect(applyEdits(make(), draft, fromISO('2027-02-10')).billingDate).toBe('2026-12-31');
  });
});

describe('totals', () => {
  it('averages every cycle to one month', () => {
    expect(monthlyCost(make({ cycle: 'yearly', price: 120 }))).toBe(10);
    expect(monthlyCost(make({ cycle: 'quarterly', price: 30 }))).toBe(10);
    expect(monthlyCost(make({ cycle: 'weekly', price: 3 }))).toBe(13);
  });

  it('agrees across the sample data', () => {
    const { subscriptions } = createDemoState();
    const now = new Date();
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const rate = monthlyRunRate(subscriptions, usd);
    expect(runRateOn(subscriptions, day, usd)).toBeCloseTo(rate, 6);
    expect(categoryShares(subscriptions, usd).reduce((sum, c) => sum + c.total, 0)).toBeCloseTo(rate, 6);

    const december = new Date(day.getFullYear(), 11, 1);
    const months = monthlyTotals(subscriptions, december, 12, day, usd).reduce((sum, m) => sum + m.total, 0);
    const year = yearlyTotals(subscriptions, day, 4, usd).find((y) => y.year === day.getFullYear())!;
    expect(months).toBeCloseTo(year.total, 6);
  });
});

describe('dates', () => {
  it('builds a six-week grid from the right weekday', () => {
    const grid = monthGrid(fromISO('2026-12-01'), 1);
    expect(grid).toHaveLength(42);
    expect(toISO(grid[0])).toBe('2026-11-30');
    expect(toISO(addMonths(fromISO('2026-12-31'), 2))).toBe('2027-02-28');
  });
});
