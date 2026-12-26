import { useState, type FormEvent } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { hasErrors, isEmail, type FieldErrors } from '@/lib/validation';
import { useApp } from '@/store/AppStore';
import type { UserProfile } from '@/types';

const AVATAR_COLORS = ['#7C5CFC', '#0E7F9C', '#C2410C', '#0F8A5F', '#C2387D', '#2563EB'];

type ProfileFields = Pick<UserProfile, 'name' | 'email' | 'avatarColor'>;

function validateProfile({ name, email }: ProfileFields): FieldErrors<ProfileFields> {
  return {
    ...(!name.trim() && { name: 'error.nameRequired' }),
    ...(!isEmail(email) && { email: 'error.email' }),
  };
}

export function ProfileSettings({ user }: { user: UserProfile }) {
  const { dispatch } = useApp();
  const { t } = useI18n();
  const toast = useToast();
  const [values, setValues] = useState<ProfileFields>({
    name: user.name,
    email: user.email,
    avatarColor: user.avatarColor,
  });
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validateProfile(values) : {};
  const changed = values.name !== user.name || values.email !== user.email || values.avatarColor !== user.avatarColor;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(validateProfile(values))) return;
    dispatch({ type: 'user/updated', patch: { ...values, name: values.name.trim(), email: values.email.trim() } });
    toast(t('toast.profileSaved'));
  };

  return (
    <Card>
      <CardHeader title={t('settings.profile')} description={t('settings.profileBody')} />
      <form onSubmit={submit} noValidate className="space-y-6">
        <div className="flex items-center gap-5">
          <Avatar user={values} className="size-16 text-xl" />
          <fieldset>
            <legend className="text-sm font-medium">{t('settings.avatarColor')}</legend>
            <div className="mt-2 flex gap-2.5">
              {AVATAR_COLORS.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  aria-label={t('settings.colorOption', { number: i + 1 })}
                  aria-pressed={values.avatarColor === color}
                  onClick={() => setValues({ ...values, avatarColor: color })}
                  className={cn(
                    'relative size-7 rounded-full transition-transform after:absolute after:-inset-1.5 hover:scale-110',
                    values.avatarColor === color && 'ring-2 ring-ink ring-offset-2 ring-offset-surface',
                  )}
                  style={{ background: color }}
                />
              ))}
            </div>
          </fieldset>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('settings.fullName')} error={errors.name && t(errors.name)}>
            {(control) => (
              <Input
                {...control}
                autoComplete="name"
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.target.value })}
              />
            )}
          </Field>
          <Field label={t('auth.email')} error={errors.email && t(errors.email)}>
            {(control) => (
              <Input
                {...control}
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => setValues({ ...values, email: e.target.value })}
              />
            )}
          </Field>
        </div>
        <Button type="submit" disabled={!changed}>
          {t('common.saveChanges')}
        </Button>
      </form>
    </Card>
  );
}
