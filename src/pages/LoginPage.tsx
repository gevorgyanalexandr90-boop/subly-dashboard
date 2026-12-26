import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/Field';
import { createDemoUser } from '@/data/demo';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { SocialButtons } from '@/features/auth/SocialButtons';
import { useEnterDemo } from '@/hooks/useEnterDemo';
import { useI18n } from '@/i18n';
import { hasErrors, isEmail, type FieldErrors } from '@/lib/validation';
import { useApp } from '@/store/AppStore';

interface LoginFields {
  email: string;
  password: string;
}

const REQUEST_MS = 700;

const validate = ({ email, password }: LoginFields): FieldErrors<LoginFields> => ({
  ...(!isEmail(email) && { email: 'error.email' }),
  ...(password.length < 8 && { password: 'error.passwordShort' }),
});

/** "maya.ellison@example.com" becomes "Maya Ellison". */
const nameFromEmail = (email: string) =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');

export function LoginPage() {
  const { state, dispatch } = useApp();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const enterDemo = useEnterDemo();
  const [values, setValues] = useState<LoginFields>({ email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const errors = submitted ? validate(values) : {};
  const destination = (location.state as { from?: string } | null)?.from ?? '/app/dashboard';

  if (state.signedIn) return <Navigate to={destination} replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(validate(values))) return;
    setLoading(true);
    // Stands in for the sign-in request. The password is never stored or sent.
    window.setTimeout(() => {
      const email = values.email.trim();
      const returning = state.user?.email.toLowerCase() === email.toLowerCase();
      dispatch({
        type: 'user/signedIn',
        user: returning && state.user ? state.user : { ...createDemoUser(), name: nameFromEmail(email), email },
        data: state.subscriptions.length > 0 ? 'keep' : 'demo',
      });
      navigate(destination, { replace: true });
    }, REQUEST_MS);
  };

  return (
    <AuthLayout title={t('auth.loginTitle')} description={t('auth.loginBody')}>
      <SocialButtons />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t('auth.email')} error={errors.email && t(errors.email)}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              placeholder="you@example.com"
            />
          )}
        </Field>
        <Field
          label={
            <span className="flex justify-between gap-4">
              {t('auth.password')}
              <Link to="/forgot-password" className="rounded font-normal text-primary-ink hover:underline">
                {t('auth.forgot')}
              </Link>
            </span>
          }
          error={errors.password && t(errors.password)}
        >
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="current-password"
              value={values.password}
              onChange={(e) => setValues({ ...values, password: e.target.value })}
            />
          )}
        </Field>
        <Button type="submit" className="h-11 w-full" loading={loading}>
          {t('auth.login')}
        </Button>
      </form>
      <Button variant="secondary" className="mt-2.5 h-11 w-full" onClick={enterDemo}>
        {t('auth.openDemo')}
      </Button>
      <p className="mt-5 text-[0.8125rem] text-muted">{t('auth.demoNote')}</p>
      <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="rounded font-medium text-primary-ink hover:underline">
          {t('auth.create')}
        </Link>
      </p>
    </AuthLayout>
  );
}
