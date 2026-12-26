import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { passwordStrength } from '@/lib/validation';

const LEVELS: { label: TranslationKey; fill: string }[] = [
  { label: 'password.short', fill: 'bg-danger' },
  { label: 'password.weak', fill: 'bg-danger' },
  { label: 'password.fair', fill: 'bg-warning' },
  { label: 'password.good', fill: 'bg-success' },
  { label: 'password.strong', fill: 'bg-success' },
];

export function PasswordStrength({ password }: { password: string }) {
  const { t } = useI18n();
  if (!password) return null;
  const score = passwordStrength(password);
  const { label, fill } = LEVELS[score];
  return (
    <div className="mt-2 flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              step <= Math.max(1, score) ? fill : 'bg-line-strong',
            )}
          />
        ))}
      </div>
      <span className="text-[0.8125rem] text-muted">{t(label)}</span>
    </div>
  );
}
