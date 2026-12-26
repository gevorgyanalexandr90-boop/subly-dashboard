import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Field, Select } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { CURRENCIES, CURRENCY_CODES } from '@/data/currencies';
import { useI18n } from '@/i18n';
import { LANGUAGES } from '@/i18n/locales';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';
import type { CurrencyCode, Language, Theme } from '@/types';

const THEMES: { id: Theme; icon: LucideIcon }[] = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
];

export function PreferenceSettings() {
  const { state, dispatch } = useApp();
  const { t } = useI18n();
  const toast = useToast();
  const { currency, language, theme } = state.settings;

  return (
    <div className="space-y-5 lg:space-y-6">
      <Card>
        <CardHeader title={t('settings.theme')} description={t('settings.themeBody')} />
        <div role="radiogroup" aria-label={t('settings.theme')} className="grid gap-3 sm:grid-cols-3">
          {THEMES.map(({ id, icon: Icon }) => {
            const selected = theme === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => dispatch({ type: 'settings/updated', patch: { theme: id } })}
                className={cn(
                  'rounded-xl border p-2 text-left transition-colors',
                  selected ? 'border-primary bg-primary-soft' : 'border-line hover:border-line-strong hover:bg-hover',
                )}
              >
                <ThemePreview theme={id} />
                <span className="flex items-center gap-2 px-1.5 pt-2.5 pb-1 text-sm font-medium">
                  <Icon className={cn('size-4', selected ? 'text-primary-ink' : 'text-muted')} aria-hidden />
                  {t(`theme.${id}`)}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title={t('settings.region')} description={t('settings.regionBody')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('settings.currency')} hint={t('settings.currencyHint')}>
            {(control) => (
              <Select
                {...control}
                value={currency}
                onChange={(e) => {
                  dispatch({ type: 'settings/updated', patch: { currency: e.target.value as CurrencyCode } });
                  toast(t('toast.currency', { name: CURRENCIES[e.target.value as CurrencyCode].name }));
                }}
              >
                {CURRENCY_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}, {CURRENCIES[code].name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('settings.language')} hint={t('settings.languageHint')}>
            {(control) => (
              <Select
                {...control}
                value={language}
                onChange={(e) =>
                  dispatch({ type: 'settings/updated', patch: { language: e.target.value as Language } })
                }
              >
                {LANGUAGES.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </Card>
    </div>
  );
}

const PREVIEW = {
  light: { page: '#F4F5FB', panel: '#FFFFFF', line: '#CBD2E1' },
  dark: { page: '#0B1020', panel: '#151E30', line: '#3A4761' },
} as const;

/** Tiny drawing of the app in each theme. "System" shows half of each. */
function ThemePreview({ theme }: { theme: Theme }) {
  const half = (mode: 'light' | 'dark', clip?: string) => {
    const c = PREVIEW[mode];
    return (
      <g clipPath={clip}>
        <rect width="160" height="84" fill={c.page} />
        <rect width="34" height="84" fill={c.panel} />
        <rect x="8" y="10" width="10" height="10" rx="3" fill="#7C5CFC" />
        {[30, 40, 50].map((y) => (
          <rect key={y} x="8" y={y} width="18" height="4" rx="2" fill={c.line} />
        ))}
        <rect x="42" y="10" width="110" height="26" rx="5" fill={c.panel} />
        <rect x="50" y="17" width="26" height="5" rx="2.5" fill={c.line} />
        <rect x="50" y="26" width="40" height="4" rx="2" fill="#7C5CFC" />
        <rect x="42" y="42" width="66" height="34" rx="5" fill={c.panel} />
        {[10, 18, 13, 22, 16].map((h, i) => (
          <rect key={i} x={50 + i * 11} y={70 - h} width="6" height={h} rx="1.5" fill="#7C5CFC" />
        ))}
        <rect x="114" y="42" width="38" height="34" rx="5" fill={c.panel} />
        <circle cx="133" cy="59" r="9" fill="none" stroke="#22D3EE" strokeWidth="4" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 160 84" className="w-full rounded-lg border border-line" aria-hidden>
      {theme === 'system' ? (
        <>
          <clipPath id="theme-left">
            <rect width="80" height="84" />
          </clipPath>
          {half('dark')}
          {half('light', 'url(#theme-left)')}
        </>
      ) : (
        half(theme)
      )}
    </svg>
  );
}
