import { CURRENCIES } from '@/data/currencies';
import type { CurrencyCode } from '@/types';

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  return (amount / CURRENCIES[from].perUsd) * CURRENCIES[to].perUsd;
}

export interface FormatMoneyOptions {
  /** Drops the decimals. Use for axis ticks and large totals. */
  whole?: boolean;
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  locale: string,
  { whole = false }: FormatMoneyOptions = {},
): string {
  const digits = whole || CURRENCIES[currency].decimals === 0 ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

/** Rounds to a tidy amount after a currency change: 180 USD becomes 165 EUR, not 165.6. */
export function roundNicely(amount: number): number {
  const step = amount >= 1000 ? 50 : amount >= 50 ? 5 : 1;
  return Math.max(step, Math.round(amount / step) * step);
}
