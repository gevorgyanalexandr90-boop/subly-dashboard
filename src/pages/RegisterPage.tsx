import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/Field';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { PasswordStrength } from '@/features/auth/PasswordStrength';
import { SocialButtons } from '@/features/auth/SocialButtons';
import { useI18n } from '@/i18n';
import { toISO } from '@/lib/dates';
import { hasErrors, isEmail, passwordStrength, type FieldErrors } from '@/lib/validation';
import { useApp } from '@/store/AppStore';

interface RegisterFields {
  name: string;
  email: string;
  password: string;
}

const REQUEST_MS = 700;

const validate = ({ name, email, password }: RegisterFields): FieldErrors<RegisterFields> => ({
  ...(!name.trim() && { name: 'error.nameRequired' }),
  ...(!isEmail(email) && { email: 'error.email' }),
  ...(passwordStrength(password) === 0 && { password: 'error.passwordShort' }),
});

export function RegisterPage() {
  const { state, dispatch, today } = useApp();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [values, setValues] = useState<RegisterFields>({ name: '', email: '', password: '' });
  const [withSample, setWithSample] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const errors = submitted ? validate(values) : {};

  if (state.signedIn) return <Navigate to="/app/dashboard" replace />;

  const set = (field: keyof RegisterFields) => (event: { target: { value: string } }) =>
    setValues({ ...values, [field]: event.target.value });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(validate(values))) return;
    setLoading(true);
    // Stands in for the sign-up request. The password is never stored or sent.
    window.setTimeout(() => {
      dispatch({
        type: 'user/signedIn',
        user: {
          name: values.name.trim(),
          email: values.email.trim(),
          memberSince: toISO(today),
          plan: 'Free',
          avatarColor: '#7C5CFC',
        },
        data: withSample ? 'demo' : 'empty',
      });
      navigate('/app/dashboard', { replace: true });
    }, REQUEST_MS);
  };

  return (
    <AuthLayout title={t('auth.registerTitle')} description={t('auth.registerBody')}>
      <SocialButtons />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t('settings.fullName')} error={errors.name && t(errors.name)}>
          {(control) => <Input {...control} autoComplete="name" value={values.name} onChange={set('name')} />}
        </Field>
        <Field label={t('auth.email')} error={errors.email && t(errors.email)}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={set('email')}
              placeholder="you@example.com"
            />
          )}
        </Field>
        <div>
          <Field
            label={t('auth.password')}
            error={errors.password && t(errors.password)}
            hint={values.password ? undefined : t('auth.passwordHint')}
          >
            {(control) => (
              <PasswordInput
                {...control}
                autoComplete="new-password"
                value={values.password}
                onChange={set('password')}
              />
            )}
          </Field>
          <PasswordStrength password={values.password} />
        </div>
        <label className="flex items-start gap-3 py-1 text-sm">
          <input
            type="checkbox"
            checked={withSample}
            onChange={(e) => setWithSample(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="mt-px grid size-5 shrink-0 place-items-center rounded-md border border-line-strong bg-inset text-transparent transition-colors peer-checked:border-primary-fill peer-checked:bg-primary-fill peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
          >
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          {t('auth.withSample')}
        </label>
        <Button type="submit" className="h-11 w-full" loading={loading}>
          {t('auth.create')}
        </Button>
      </form>
      <p className="mt-5 text-[0.8125rem] text-muted">{t('auth.demoNote')}</p>
      <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="rounded font-medium text-primary-ink hover:underline">
          {t('auth.login')}
        </Link>
      </p>
    </AuthLayout>
  );
}
