import { Menu as MenuIcon, Moon, Plus, Search, Sun } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { Button, IconButton } from '@/components/ui/Button';
import { NotificationsMenu } from '@/features/notifications/NotificationsMenu';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useIsDark, useToggleTheme } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';

interface TopbarProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

export function Topbar({ onOpenMenu, onOpenSearch }: TopbarProps) {
  const { t } = useI18n();
  const { add } = useSubscriptionActions();
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();

  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center gap-1.5 border-b border-line px-3 sm:gap-2 sm:px-6 lg:px-8">
      <IconButton label={t('nav.openMenu')} onClick={onOpenMenu} className="lg:hidden">
        <MenuIcon className="size-5" aria-hidden />
      </IconButton>
      <LogoMark className="size-7 sm:hidden" />

      <button
        type="button"
        onClick={onOpenSearch}
        className="hidden h-10 w-full max-w-xs items-center gap-2.5 rounded-[10px] border border-line bg-surface/60 px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink sm:flex"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 truncate text-left">{t('search.open')}</span>
        <kbd className="rounded-md border border-line px-1.5 font-sans text-xs">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>

      <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
        <IconButton label={t('search.open')} onClick={onOpenSearch} className="sm:hidden">
          <Search className="size-[1.125rem]" aria-hidden />
        </IconButton>
        <IconButton label={t(dark ? 'theme.toLight' : 'theme.toDark')} onClick={toggleTheme}>
          {dark ? <Sun className="size-[1.125rem]" aria-hidden /> : <Moon className="size-[1.125rem]" aria-hidden />}
        </IconButton>
        <NotificationsMenu />
        <Button
          onClick={add}
          className="ml-1 max-sm:size-10 max-sm:p-0"
          aria-label={t('form.addTitle')}
          icon={<Plus className="size-4" aria-hidden />}
        >
          <span className="max-sm:hidden">{t('form.addTitle')}</span>
        </Button>
      </div>
    </header>
  );
}
