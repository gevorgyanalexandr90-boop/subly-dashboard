import { Bell, CircleUser, ShieldCheck, SlidersHorizontal, UserRound, type LucideIcon } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { AccountSettings } from '@/features/settings/AccountSettings';
import { NotificationSettings } from '@/features/settings/NotificationSettings';
import { PreferenceSettings } from '@/features/settings/PreferenceSettings';
import { ProfileSettings } from '@/features/settings/ProfileSettings';
import { SecuritySettings } from '@/features/settings/SecuritySettings';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';

type SectionId = 'profile' | 'account' | 'preferences' | 'notifications' | 'security';

const SECTIONS: { id: SectionId; label: TranslationKey; icon: LucideIcon }[] = [
  { id: 'profile', label: 'settings.profile', icon: UserRound },
  { id: 'account', label: 'settings.account', icon: CircleUser },
  { id: 'preferences', label: 'settings.preferences', icon: SlidersHorizontal },
  { id: 'notifications', label: 'settings.notifications', icon: Bell },
  { id: 'security', label: 'settings.security', icon: ShieldCheck },
];

export function SettingsPage() {
  const { user } = useApp().state;
  const { t } = useI18n();
  const [params] = useSearchParams();
  const section = SECTIONS.find((s) => s.id === params.get('section'))?.id ?? 'profile';
  if (!user) return null;

  return (
    <>
      <PageHeader title={t('nav.settings')} />
      <div className="grid items-start gap-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav
          aria-label={t('nav.settings')}
          className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24"
        >
          <ul className="flex gap-1 lg:flex-col">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <Link
                  to={`/app/settings?section=${id}`}
                  replace
                  aria-current={section === id ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium whitespace-nowrap transition-colors',
                    section === id
                      ? 'bg-primary-soft text-ink [&>svg]:text-primary-ink'
                      : 'text-muted hover:bg-hover hover:text-ink',
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {t(label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl min-w-0">
          {section === 'profile' && <ProfileSettings user={user} />}
          {section === 'account' && <AccountSettings user={user} />}
          {section === 'preferences' && <PreferenceSettings />}
          {section === 'notifications' && <NotificationSettings />}
          {section === 'security' && <SecuritySettings />}
        </div>
      </div>
    </>
  );
}
