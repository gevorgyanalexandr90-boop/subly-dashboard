import { MailCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { useI18n } from '@/i18n';
import { isEmail } from '@/lib/validation';

const REQUEST_MS = 700;

export function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'editing' | 'invalid' | 'loading' | 'done'>('editing');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setStatus('invalid');
      return;
    }
    setStatus('loading');
    window.setTimeout(() => setStatus('done'), REQUEST_MS);
  };

  if (status === 'done') {
    return (
      <AuthLayout title={t('auth.resetDone')} description={t('auth.resetDoneBody', { email: email.trim() })}>
        <p className="mb-6 flex gap-3 rounded-xl bg-primary-soft px-4 py-3.5 text-sm">
          <MailCheck className="mt-0.5 size-4 shrink-0 text-primary-ink" aria-hidden />
          {t('auth.resetDemo')}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink to="/login">{t('auth.backToLogin')}</ButtonLink>
          <Button variant="secondary" onClick={() => setStatus('editing')}>
            {t('auth.otherEmail')}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={t('auth.resetTitle')} description={t('auth.resetBody')}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t('auth.email')} error={status === 'invalid' ? t('error.email') : undefined}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'invalid') setStatus('editing');
              }}
              placeholder="you@example.com"
            />
          )}
        </Field>
        <Button type="submit" className="h-11 w-full" loading={status === 'loading'}>
          {t('auth.resetSubmit')}
        </Button>
      </form>
      <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
        {t('auth.remembered')}{' '}
        <Link to="/login" className="rounded font-medium text-primary-ink hover:underline">
          {t('auth.login')}
        </Link>
      </p>
    </AuthLayout>
  );
}
