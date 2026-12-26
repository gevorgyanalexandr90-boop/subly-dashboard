import type { Language } from '@/types';

/** Used for dates, numbers and currency. */
export const LOCALES: Record<Language, string> = { en: 'en-US', es: 'es-ES', fr: 'fr-FR' };

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
  { id: 'fr', label: 'Français' },
];

/** 0 = Sunday, 1 = Monday. */
export const WEEK_STARTS_ON: Record<Language, number> = { en: 0, es: 1, fr: 1 };
