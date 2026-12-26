import { useMemo } from 'react';
import { useApp } from '@/store/AppStore';
import type { Language } from '@/types';
import { en, type TranslationKey } from './en';
import { es } from './es';
import { fr } from './fr';
import { LOCALES } from './locales';

export type { TranslationKey };

type Variables = Record<string, string | number>;

/** "inDays" for a pair of keys "inDays_one" and "inDays_other". */
type PluralKey = TranslationKey extends infer K ? (K extends `${infer Base}_one` ? Base : never) : never;

const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = { en, es, fr };

const DATE_STYLES = {
  short: { month: 'short', day: 'numeric' },
  medium: { month: 'short', day: 'numeric', year: 'numeric' },
  weekday: { weekday: 'long', month: 'long', day: 'numeric' },
  month: { month: 'long' },
  monthShort: { month: 'short' },
  monthYear: { month: 'long', year: 'numeric' },
  monthYearShort: { month: 'short', year: '2-digit' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_STYLES;

export interface I18n {
  locale: string;
  language: Language;
  t: (key: TranslationKey, variables?: Variables) => string;
  /** Picks the singular or plural form for `count`. */
  tn: (key: PluralKey, count: number, variables?: Variables) => string;
  date: (date: Date, style?: DateStyle) => string;
  /** "Today", "Tomorrow" or "In 5 days". */
  relativeDay: (days: number) => string;
  percent: (value: number) => string;
}

function fill(template: string, variables: Variables = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => String(variables[name] ?? match));
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function createI18n(language: Language): I18n {
  const dictionary = DICTIONARIES[language];
  const locale = LOCALES[language];
  const plural = new Intl.PluralRules(locale);

  const t: I18n['t'] = (key, variables) => fill(dictionary[key], variables);
  const tn: I18n['tn'] = (key, count, variables) => {
    const form = plural.select(count) === 'one' ? 'one' : 'other';
    return fill(dictionary[`${key}_${form}` as TranslationKey], { count, ...variables });
  };

  return {
    locale,
    language,
    t,
    tn,
    date: (date, style = 'short') => {
      const text = new Intl.DateTimeFormat(locale, DATE_STYLES[style]).format(date);
      return style.startsWith('month') || style === 'weekday' ? capitalize(text) : text;
    },
    relativeDay: (days) => (days === 0 ? t('date.today') : days === 1 ? t('date.tomorrow') : tn('date.inDays', days)),
    percent: (value) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(value),
  };
}

export function useI18n(): I18n {
  const { language } = useApp().state.settings;
  return useMemo(() => createI18n(language), [language]);
}
