import { Laptop, Smartphone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Field, PasswordInput } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { ToggleRow } from '@/components/ui/Toggle';
import { PasswordStrength } from '@/features/auth/PasswordStrength';
import { useI18n } from '@/i18n';
import { hasErrors, passwordStrength, type FieldErrors } from '@/lib/validation';
import { useApp } from '@/store/AppStore';

interface PasswordFields {
  current: string;
  next: string;
  repeat: string;
}

const EMPTY: PasswordFields = { current: '', next: '', repeat: '' };

function validatePasswords({ current, next, repeat }: PasswordFields): FieldErrors<PasswordFields> {
  return {
    ...(!current && { current: 'error.currentPassword' }),
    ...(passwordStrength(next) === 0
      ? { next: 'error.passwordShort' }
      : next === current && { next: 'error.passwordSame' }),
    ...(repeat !== next && { repeat: 'error.passwordMatch' }),
  };
}

/** Sample devices for the demo. A real backend would list the account's sessions. */
const OTHER_SESSIONS = [
  { id: 'phone', device: 'iPhone, Safari', daysAgo: 1, icon: Smartphone },
  { id: 'tablet', device: 'Windows, Edge', daysAgo: 6, icon: Laptop },
];

export function SecuritySettings() {
  const { state, dispatch } = useApp();
  const { t, tn } = useI18n();
  const toast = useToast();
  const [values, setValues] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [sessions, setSessions] = useState(OTHER_SESSIONS);
  const errors = submitted ? validatePasswords(values) : {};

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(validatePasswords(values))) return;
    // Passwords are checked here but never stored. Send them to your API instead.
    setValues(EMPTY);
    setSubmitted(false);
    toast(t('toast.passwordChecked'), { tone: 'info' });
  };

  const field = (name: keyof PasswordFields, label: string, autoComplete: string) => (
    <Field label={label} error={errors[name] && t(errors[name])}>
      {(control) => (
        <PasswordInput
          {...control}
          autoComplete={autoComplete}
          value={values[name]}
          onChange={(e) => setValues({ ...values, [name]: e.target.value })}
        />
      )}
    </Field>
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      <Card>
        <CardHeader title={t('security.password')} description={t('security.passwordBody')} />
        <form onSubmit={submit} noValidate className="max-w-md space-y-4">
          {field('current', t('security.current'), 'current-password')}
          <div>
            {field('next', t('security.new'), 'new-password')}
            <PasswordStrength password={values.next} />
          </div>
          {field('repeat', t('security.repeat'), 'new-password')}
          <Button type="submit">{t('security.change')}</Button>
        </form>
      </Card>

      <Card className="py-2.5 sm:py-3">
        <ToggleRow
          label={t('security.twoFactor')}
          description={t('security.twoFactorBody')}
          checked={state.settings.twoFactor}
          onChange={(twoFactor) => {
            dispatch({ type: 'settings/updated', patch: { twoFactor } });
            toast(t(twoFactor ? 'toast.twoFactorOn' : 'toast.twoFactorOff'));
          }}
        />
      </Card>

      <Card>
        <CardHeader title={t('security.sessions')} description={t('security.sessionsBody')} className="mb-2" />
        <ul className="divide-y divide-line">
          <li className="flex items-center gap-3.5 py-3.5">
            <Laptop className="size-5 text-muted" aria-hidden />
            <span className="flex-1 text-sm font-medium">{t('security.thisBrowser')}</span>
            <Badge tone="success">{t('security.activeNow')}</Badge>
          </li>
          {sessions.map(({ id, device, daysAgo, icon: Icon }) => (
            <li key={id} className="flex items-center gap-3.5 py-3">
              <Icon className="size-5 text-muted" aria-hidden />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-medium">{device}</span>
                <span className="block text-muted">{tn('security.lastSeen', daysAgo)}</span>
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSessions((list) => list.filter((s) => s.id !== id));
                  toast(t('toast.sessionEnded', { name: device }));
                }}
              >
                {t('auth.signOut')}
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
