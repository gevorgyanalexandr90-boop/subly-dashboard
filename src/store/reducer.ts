import { CATEGORY_IDS } from '@/data/categories';
import { createDemoState, createEmptyState } from '@/data/demo';
import { convertCurrency, roundNicely } from '@/lib/money';
import type { AppState, Budget, CurrencyCode, Settings, Subscription, UserProfile } from '@/types';

export type AppAction =
  | { type: 'subscription/added'; subscription: Subscription }
  | { type: 'subscription/updated'; subscription: Subscription }
  | { type: 'subscription/removed'; id: string }
  | { type: 'subscription/restored'; subscription: Subscription; index: number }
  | { type: 'settings/updated'; patch: Partial<Settings> }
  | { type: 'budget/updated'; patch: Partial<Budget> }
  | { type: 'notifications/read'; ids: string[] }
  | { type: 'notifications/dismissed'; id: string }
  | { type: 'user/signedIn'; user: UserProfile; data: 'demo' | 'empty' | 'keep' }
  | { type: 'user/signedOut' }
  | { type: 'user/updated'; patch: Partial<UserProfile> }
  | { type: 'data/demoLoaded' }
  | { type: 'data/cleared' };

const unique = (ids: string[]) => [...new Set(ids)];

export function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'subscription/added':
      return { ...state, subscriptions: [action.subscription, ...state.subscriptions] };

    case 'subscription/updated':
      return {
        ...state,
        subscriptions: state.subscriptions.map((s) => (s.id === action.subscription.id ? action.subscription : s)),
      };

    case 'subscription/removed':
      return { ...state, subscriptions: state.subscriptions.filter((s) => s.id !== action.id) };

    case 'subscription/restored':
      return { ...state, subscriptions: state.subscriptions.toSpliced(action.index, 0, action.subscription) };

    case 'settings/updated': {
      const settings = { ...state.settings, ...action.patch };
      const budget =
        settings.currency === state.settings.currency
          ? state.budget
          : convertBudget(state.budget, state.settings.currency, settings.currency);
      return { ...state, settings, budget };
    }

    case 'budget/updated':
      return { ...state, budget: { ...state.budget, ...action.patch } };

    case 'notifications/read':
      return {
        ...state,
        notifications: { ...state.notifications, read: unique([...state.notifications.read, ...action.ids]) },
      };

    case 'notifications/dismissed':
      return {
        ...state,
        notifications: { ...state.notifications, dismissed: unique([...state.notifications.dismissed, action.id]) },
      };

    case 'user/signedIn': {
      const base = action.data === 'demo' ? withDemoData(state) : action.data === 'empty' ? withoutData(state) : state;
      return { ...base, user: action.user, signedIn: true };
    }

    case 'user/signedOut':
      return { ...state, signedIn: false };

    case 'user/updated':
      return state.user ? { ...state, user: { ...state.user, ...action.patch } } : state;

    case 'data/demoLoaded':
      return withDemoData(state);

    case 'data/cleared':
      return withoutData(state);
  }
}

function withDemoData(state: AppState): AppState {
  const demo = createDemoState();
  return {
    ...state,
    subscriptions: demo.subscriptions,
    budget: convertBudget(demo.budget, 'USD', state.settings.currency),
    notifications: demo.notifications,
  };
}

function withoutData(state: AppState): AppState {
  const { subscriptions, budget, notifications } = createEmptyState();
  return { ...state, subscriptions, budget, notifications };
}

function convertBudget(budget: Budget, from: CurrencyCode, to: CurrencyCode): Budget {
  if (from === to) return budget;
  const convert = (amount: number) => (amount > 0 ? roundNicely(convertCurrency(amount, from, to)) : 0);
  const categoryLimits: Budget['categoryLimits'] = {};
  for (const id of CATEGORY_IDS) {
    const limit = budget.categoryLimits[id];
    if (limit !== undefined) categoryLimits[id] = convert(limit);
  }
  return { ...budget, monthly: convert(budget.monthly), categoryLimits };
}
