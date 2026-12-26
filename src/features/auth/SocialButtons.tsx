import { Info } from 'lucide-react';
import { useState } from 'react';
import { SERVICE_LOGOS } from '@/components/brand/serviceLogos';
import { Button } from '@/components/ui/Button';
import { useEnterDemo } from '@/hooks/useEnterDemo';
import { useIsDark } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';

const PROVIDERS = [
  { name: 'Google', light: 'google', dark: 'google' },
  { name: 'Apple', light: 'apple', dark: 'apple-light' },
  { name: 'GitHub', light: 'github', dark: 'github-light' },
];

/** Visual only: real sign-in needs an OAuth backend, so the buttons say so. */
export function SocialButtons() {
  const { t } = useI18n();
  const dark = useIsDark();
  const enterDemo = useEnterDemo();
  const [chosen, setChosen] = useState<string | null>(null);

  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5">
        {PROVIDERS.map(({ name, ...logo }) => (
          <Button
            key={name}
            variant="secondary"
            className="h-11 px-2"
            aria-label={t('auth.continueWith', { name })}
            onClick={() => setChosen(name)}
          >
            <img src={SERVICE_LOGOS[dark ? logo.dark : logo.light]} alt="" className="size-4.5 object-contain" />
            {name}
          </Button>
        ))}
      </div>
      {chosen && (
        <div role="status" className="mt-3 flex gap-2.5 rounded-xl bg-primary-soft px-3.5 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary-ink" aria-hidden />
          <p>
            {t('auth.socialUnavailable', { name: chosen })}{' '}
            <button
              type="button"
              onClick={enterDemo}
              className="rounded font-medium text-primary-ink underline underline-offset-2"
            >
              {t('auth.openDemo')}
            </button>
          </p>
        </div>
      )}
      <div className="my-6 flex items-center gap-4 text-[0.8125rem] text-muted before:h-px before:flex-1 before:bg-line-strong after:h-px after:flex-1 after:bg-line-strong">
        {t('auth.orEmail')}
      </div>
    </div>
  );
}
