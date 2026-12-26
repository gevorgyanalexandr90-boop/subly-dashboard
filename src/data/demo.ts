import { serviceById } from '@/data/services';
import { addDays, addMonths, startOfDay, toISO } from '@/lib/dates';
import type { AppState, BillingCycle, Budget, Settings, Subscription, SubscriptionStatus, UserProfile } from '@/types';

interface DemoEntry {
  service: string;
  price: number;
  cycle?: BillingCycle;
  /** Days until the next payment, so the demo always has upcoming payments. */
  nextIn: number;
  monthsAgo: number;
  card: string;
  status?: SubscriptionStatus;
  endedDaysAgo?: number;
  /** Earlier prices as [amount, months ago the price ended]. */
  earlier?: [amount: number, endedMonthsAgo: number][];
  notes?: string;
}

const VISA = 'Visa 4417';
const MASTERCARD = 'Mastercard 8052';
const PAYPAL = 'PayPal';

const ENTRIES: DemoEntry[] = [
  {
    service: 'adobe-creative-cloud',
    price: 69.99,
    nextIn: 1,
    monthsAgo: 31,
    card: MASTERCARD,
    earlier: [
      [54.99, 19],
      [59.99, 5],
    ],
    notes: 'Used for client work. Review before the next price change.',
  },
  { service: 'netflix', price: 17.99, nextIn: 3, monthsAgo: 50, card: VISA, earlier: [[15.49, 14]] },
  { service: 'chatgpt-plus', price: 20, nextIn: 4, monthsAgo: 21, card: VISA },
  {
    service: 'notion',
    price: 12,
    nextIn: 5,
    monthsAgo: 0,
    card: VISA,
    status: 'trial',
    notes: 'Decide before the trial ends.',
  },
  { service: 'spotify', price: 11.99, nextIn: 7, monthsAgo: 62, card: PAYPAL, earlier: [[10.99, 17]] },
  {
    service: 'disney-plus',
    price: 18.99,
    nextIn: 10,
    monthsAgo: 38,
    card: VISA,
    earlier: [
      [13.99, 26],
      [15.99, 3],
    ],
  },
  { service: 'youtube', price: 13.99, nextIn: 13, monthsAgo: 27, card: MASTERCARD },
  { service: 'amazon-prime', price: 139, cycle: 'yearly', nextIn: 18, monthsAgo: 72, card: VISA },
  { service: 'playstation-plus', price: 24.99, cycle: 'quarterly', nextIn: 23, monthsAgo: 18, card: PAYPAL },
  { service: 'dropbox', price: 119.88, cycle: 'yearly', nextIn: 52, monthsAgo: 48, card: MASTERCARD },
  {
    service: 'microsoft-365',
    price: 99.99,
    cycle: 'yearly',
    nextIn: 131,
    monthsAgo: 60,
    card: VISA,
    earlier: [[69.99, 19]],
  },
  {
    service: 'apple-music',
    price: 10.99,
    nextIn: 15,
    monthsAgo: 24,
    card: VISA,
    status: 'paused',
    endedDaysAgo: 68,
    notes: 'Paused: Spotify covers the same music.',
  },
  {
    service: 'strava',
    price: 79.99,
    cycle: 'yearly',
    nextIn: 214,
    monthsAgo: 24,
    card: VISA,
    status: 'cancelled',
    endedDaysAgo: 40,
  },
];

/** Builds the sample subscriptions around today's date. */
export function createDemoSubscriptions(now = new Date()): Subscription[] {
  const today = startOfDay(now);
  return ENTRIES.map((entry) => {
    const service = serviceById(entry.service)!;
    const billingDate = addDays(today, entry.nextIn);
    const startedOn =
      entry.status === 'trial' ? addDays(today, entry.nextIn - 14) : addMonths(billingDate, -entry.monthsAgo);

    const earlier = entry.earlier ?? [];
    const priceHistory = [...earlier.map(([amount]) => amount), entry.price].map((amount, i) => ({
      amount,
      from: toISO(i === 0 ? startedOn : addMonths(billingDate, -earlier[i - 1][1])),
    }));

    return {
      id: `demo-${service.id}`,
      name: service.name,
      serviceId: service.id,
      website: service.website,
      category: service.category,
      price: entry.price,
      currency: 'USD',
      cycle: entry.cycle ?? 'monthly',
      billingDate: toISO(billingDate),
      startedOn: toISO(startedOn),
      endedOn: entry.endedDaysAgo === undefined ? undefined : toISO(addDays(today, -entry.endedDaysAgo)),
      status: entry.status ?? 'active',
      paymentMethod: entry.card,
      notes: entry.notes,
      priceHistory,
    };
  });
}

export const DEFAULT_SETTINGS: Settings = {
  currency: 'USD',
  language: 'en',
  theme: 'dark',
  notifications: { upcoming: true, leadDays: 5, renewals: true, trials: true, budget: true, priceChanges: true },
  twoFactor: false,
};

export const DEFAULT_BUDGET: Budget = {
  monthly: 185,
  warnAt: 80,
  categoryLimits: { entertainment: 60, design: 65, ai: 25, music: 15, productivity: 20 },
};

export const createDemoUser = (now = new Date()): UserProfile => ({
  name: 'Maya Ellison',
  email: 'maya@example.com',
  memberSince: toISO(addMonths(now, -14)),
  plan: 'Plus',
  avatarColor: '#7C5CFC',
});

export const createEmptyState = (): AppState => ({
  version: 1,
  user: null,
  signedIn: false,
  subscriptions: [],
  settings: DEFAULT_SETTINGS,
  budget: { monthly: 0, warnAt: 80, categoryLimits: {} },
  notifications: { read: [], dismissed: [] },
});

export const createDemoState = (): AppState => ({
  ...createEmptyState(),
  user: createDemoUser(),
  signedIn: true,
  subscriptions: createDemoSubscriptions(),
  budget: DEFAULT_BUDGET,
});
