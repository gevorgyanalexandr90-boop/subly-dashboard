import { useDeferredValue, useMemo, useState } from 'react';
import { nextPaymentDate } from '@/lib/billing';
import type { SortKey } from '@/lib/subscriptions';
import { useApp } from '@/store/AppStore';
import type { CategoryId, SubscriptionStatus } from '@/types';

export interface SubscriptionFilters {
  query: string;
  category: CategoryId | 'all';
  status: SubscriptionStatus | 'all';
  sort: SortKey;
}

const INITIAL: SubscriptionFilters = { query: '', category: 'all', status: 'all', sort: 'nextPayment' };

/** Search, filter and sort state for the subscriptions page, plus the matching list. */
export function useSubscriptionFilters() {
  const { state, today, convert } = useApp();
  const [filters, setFilters] = useState(INITIAL);
  const query = useDeferredValue(filters.query.trim().toLowerCase());
  const { category, status, sort } = filters;

  const results = useMemo(() => {
    const price = (s: (typeof state.subscriptions)[number]) => convert(s.price, s.currency);
    const next = (s: (typeof state.subscriptions)[number]) => nextPaymentDate(s, today)?.getTime() ?? Infinity;

    return state.subscriptions
      .filter(
        (s) =>
          (category === 'all' || s.category === category) &&
          (status === 'all' || s.status === status) &&
          `${s.name} ${s.website ?? ''} ${s.paymentMethod} ${s.notes ?? ''}`.toLowerCase().includes(query),
      )
      .sort((a, b) => {
        if (sort === 'priceHigh') return price(b) - price(a);
        if (sort === 'priceLow') return price(a) - price(b);
        if (sort === 'name') return a.name.localeCompare(b.name);
        // Paused and cancelled subscriptions have no next payment, so they go last.
        const [nextA, nextB] = [next(a), next(b)];
        return nextA === nextB ? a.name.localeCompare(b.name) : nextA - nextB;
      });
  }, [state, today, convert, query, category, status, sort]);

  return {
    filters,
    results,
    setFilter: <K extends keyof SubscriptionFilters>(key: K, value: SubscriptionFilters[K]) =>
      setFilters((current) => ({ ...current, [key]: value })),
    isFiltered: filters.query.trim() !== '' || category !== 'all' || status !== 'all',
    clear: () => setFilters((current) => ({ ...INITIAL, sort: current.sort })),
  };
}
