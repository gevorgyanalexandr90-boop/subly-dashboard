import { ChevronsUpDown, CircleHelp, LogOut, Settings, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Menu } from '@/components/ui/Menu';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';

export function UserMenu({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { state, dispatch } = useApp();
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user } = state;
  if (!user) return null;

  const go = (to: string) => () => {
    navigate(to);
    onNavigate?.();
  };

  return (
    <Menu
      placement="top-start"
      className={collapsed ? undefined : 'w-full'}
      items={[
        { label: t('settings.profile'), icon: <UserRound />, onSelect: go('/app/settings?section=profile') },
        { label: t('nav.settings'), icon: <Settings />, onSelect: go('/app/settings') },
        { label: t('nav.help'), icon: <CircleHelp />, onSelect: go('/app/help') },
        {
          label: t('auth.signOut'),
          icon: <LogOut />,
          separated: true,
          onSelect: () => {
            navigate('/login');
            dispatch({ type: 'user/signedOut' });
          },
        },
      ]}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={t('nav.account')}
          className={cn(
            'flex items-center gap-3 rounded-xl text-left transition-colors hover:bg-hover',
            collapsed ? 'rounded-full p-0.5' : 'w-full p-2',
          )}
        >
          <Avatar user={user} />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-[0.8125rem] text-muted">{user.email}</span>
              </span>
              <ChevronsUpDown className="size-4 text-muted" aria-hidden />
            </>
          )}
        </button>
      )}
    />
  );
}
