import type { TranslationKey } from '@/i18n/en';

/** Maps field names to the translation key of their error message. */
export type FieldErrors<T> = Partial<Record<keyof T, TranslationKey>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export const isEmail = (value: string) => EMAIL.test(value.trim());
export const isDomain = (value: string) => DOMAIN.test(value);

/** "https://www.example.com/plans" becomes "example.com". */
export function toDomain(value: string): string {
  return value
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .split(/[/?#]/)[0]
    .toLowerCase();
}

/** Scores a password from 0 (too short) to 4 (strong). */
export function passwordStrength(password: string): number {
  if (password.length < 8) return 0;
  const checks = [
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^\w\s]/.test(password),
    password.length >= 12,
  ];
  return Math.max(1, checks.filter(Boolean).length);
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
