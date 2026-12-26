import { createContext, use, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { createEmptyState } from '@/data/demo';
import { useToday } from '@/hooks/useToday';
import { LOCALES } from '@/i18n/locales';
import type { Convert } from '@/lib/analytics';
import { settleTrials } from '@/lib/billing';
import { startOfDay } from '@/lib/dates';
import { convertCurrency, formatMoney, type FormatMoneyOptions } from '@/lib/money';
import { loadState, saveState } from '@/lib/storage';
import type { AppState } from '@/types';
import { reducer, type AppAction } from './reducer';

interface AppStore {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  /** Midnight today. Updates when the day changes. */
  today: Date;
  /** Converts an amount into the display currency. */
  convert: Convert;
  /** Formats an amount that is already in the display currency. */
  money: (amount: number, options?: FormatMoneyOptions) => string;
}

const AppStoreContext = createContext<AppStore | null>(null);

interface AppStoreProviderProps {
  children: ReactNode;
  /** Starts from this state and never saves. Used for the landing page preview. */
  seed?: AppState;
}

function init(seed: AppState | undefined): AppState {
  const state = seed ?? loadState() ?? createEmptyState();
  return { ...state, subscriptions: settleTrials(state.subscriptions, startOfDay(new Date())) };
}

export function AppStoreProvider({ children, seed }: AppStoreProviderProps) {
  const [state, dispatch] = useReducer(reducer, seed, init);
  const today = useToday();
  const { currency, language } = state.settings;

  useEffect(() => {
    if (!seed) saveState(state);
  }, [seed, state]);

  const store = useMemo<AppStore>(
    () => ({
      state,
      dispatch,
      today,
      convert: (amount, from) => convertCurrency(amount, from, currency),
      money: (amount, options) => formatMoney(amount, currency, LOCALES[language], options),
    }),
    [state, today, currency, language],
  );

  return <AppStoreContext value={store}>{children}</AppStoreContext>;
}

export function useApp(): AppStore {
  const store = use(AppStoreContext);
  if (!store) throw new Error('useApp must be used inside <AppStoreProvider>');
  return store;
}
