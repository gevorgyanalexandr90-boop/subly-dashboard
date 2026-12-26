/** Calendar date in local time, formatted as YYYY-MM-DD. */
export type ISODate = string;

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type SubscriptionStatus = 'active' | 'trial' | 'paused' | 'cancelled';

export type CategoryId =
  'entertainment' | 'design' | 'ai' | 'shopping' | 'music' | 'health' | 'productivity' | 'storage' | 'other';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'CHF' | 'JPY' | 'INR' | 'BRL';

export type Language = 'en' | 'es' | 'fr';

export type Theme = 'light' | 'dark' | 'system';

/** A price that applies from a given date until the next entry. */
export interface PricePoint {
  from: ISODate;
  amount: number;
}

export interface Subscription {
  id: string;
  name: string;
  /** Links to an entry in the service catalog, which supplies the logo. */
  serviceId?: string;
  /** Used to look up a logo for services outside the catalog. */
  website?: string;
  category: CategoryId;
  price: number;
  currency: CurrencyCode;
  cycle: BillingCycle;
  /** One known billing date. Every other billing date is derived from it. */
  billingDate: ISODate;
  startedOn: ISODate;
  /** Set when the subscription is paused or cancelled: no charges on or after this day. */
  endedOn?: ISODate;
  /** Earlier pauses. No charges fall between `from` (inclusive) and `to` (exclusive). */
  gaps?: { from: ISODate; to: ISODate }[];
  status: SubscriptionStatus;
  paymentMethod: string;
  notes?: string;
  /** Oldest first. The last entry always matches `price`. */
  priceHistory: PricePoint[];
}

export type SubscriptionDraft = Omit<Subscription, 'id' | 'priceHistory' | 'endedOn' | 'gaps'>;

/** One payment, past or scheduled. Always derived, never stored. */
export interface Charge {
  id: string;
  subscription: Subscription;
  date: Date;
  amount: number;
  /** False while the payment is still to come, including on its billing day. */
  paid: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  memberSince: ISODate;
  plan: 'Free' | 'Plus' | 'Family';
  avatarColor: string;
}

export interface NotificationPreferences {
  upcoming: boolean;
  /** How many days before a payment to send the reminder. */
  leadDays: number;
  renewals: boolean;
  trials: boolean;
  budget: boolean;
  priceChanges: boolean;
}

export interface Settings {
  currency: CurrencyCode;
  language: Language;
  theme: Theme;
  notifications: NotificationPreferences;
  twoFactor: boolean;
}

export interface Budget {
  /** Monthly limit in the display currency. */
  monthly: number;
  /** Percent of the budget at which the first alert appears. */
  warnAt: number;
  categoryLimits: Partial<Record<CategoryId, number>>;
}

export interface NotificationState {
  read: string[];
  dismissed: string[];
}

export interface AppState {
  version: 1;
  user: UserProfile | null;
  signedIn: boolean;
  subscriptions: Subscription[];
  settings: Settings;
  budget: Budget;
  notifications: NotificationState;
}
