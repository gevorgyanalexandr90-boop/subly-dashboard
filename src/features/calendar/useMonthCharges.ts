import { useMemo } from 'react';
import { WEEK_STARTS_ON } from '@/i18n/locales';
import { allChargesBetween } from '@/lib/billing';
import { monthGrid, toISO } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Charge } from '@/types';

/** The visible days of a month and the charges on each one. */
export function useMonthCharges(month: Date) {
  const { state, today } = useApp();
  const weekStart = WEEK_STARTS_ON[state.settings.language];

  return useMemo(() => {
    const days = monthGrid(month, weekStart);
    const byDay = new Map<string, Charge[]>();
    for (const charge of allChargesBetween(state.subscriptions, days[0], days[41], today)) {
      const key = toISO(charge.date);
      byDay.set(key, [...(byDay.get(key) ?? []), charge]);
    }
    return { days, byDay };
  }, [month, weekStart, state.subscriptions, today]);
}
