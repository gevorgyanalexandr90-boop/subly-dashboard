import type { CurrencyCode } from '@/types';

interface Currency {
  code: CurrencyCode;
  name: string;
  decimals: 0 | 2;
  /** Fixed sample rate: units of this currency for 1 US dollar. */
  perUsd: number;
}

/** Sample rates for the demo. In production, replace them with a daily exchange-rate feed. */
export const CURRENCIES: Record<CurrencyCode, Currency> = {
  USD: { code: 'USD', name: 'US dollar', decimals: 2, perUsd: 1 },
  EUR: { code: 'EUR', name: 'Euro', decimals: 2, perUsd: 0.86 },
  GBP: { code: 'GBP', name: 'British pound', decimals: 2, perUsd: 0.75 },
  CAD: { code: 'CAD', name: 'Canadian dollar', decimals: 2, perUsd: 1.38 },
  AUD: { code: 'AUD', name: 'Australian dollar', decimals: 2, perUsd: 1.5 },
  CHF: { code: 'CHF', name: 'Swiss franc', decimals: 2, perUsd: 0.8 },
  JPY: { code: 'JPY', name: 'Japanese yen', decimals: 0, perUsd: 152 },
  INR: { code: 'INR', name: 'Indian rupee', decimals: 2, perUsd: 88 },
  BRL: { code: 'BRL', name: 'Brazilian real', decimals: 2, perUsd: 5.4 },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];
