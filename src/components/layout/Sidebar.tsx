import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { Logo, LogoMark } from '@/components/brand/Logo';
import { IconButton } from '@/components/ui/Button';
import { budgetTone, Meter } from '@/components/ui/Meter';
import { useI18n } from '@/i18n';
import { totalForMonth } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';
import { MAIN_NAVIGATION, SECONDARY_NAVIGATION, type NavigationItem } from './navigation';
import { UserMenu } from './UserMenu';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  /** Called after a link is followed, so the mobile drawer can close. */
  onNavigate?: () => void;
  /** Highlights this link whatever the current page is. Used by the landing page preview. */
  activePath?: string;
}

export function Sidebar({ collapsed = false, onToggle, onNavigate, activePath }: SidebarProps) {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className={cn('flex h-16 items-center', collapsed ? 'justify-center' : 'justify-between pr-3 pl-5')}>
        <Link to="/" onClick={onNavigate} aria-label={t('nav.home')} className="rounded-lg">
          {collapsed ? <LogoMark /> : <Logo />}
        </Link>
        {onToggle && !collapsed && (
          <IconButton label={t('nav.collapse')} onClick={onToggle}>
            <PanelLeftClose className="size-[1.125rem]" aria-hidden />
          </IconButton>
        )}
      </div>

      <nav
        aria-label={t('nav.main')}
        className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pt-3 pb-3"
      >
        <ul className="space-y-1">
          {MAIN_NAVIGATION.map((item) => (
            <SidebarLink
              key={item.to}
              item={item}
              collapsed={collapsed}
              onNavigate={onNavigate}
              forceActive={activePath === item.to}
            />
          ))}
        </ul>
        <div className="min-h-6 flex-1" />
        {!collapsed && <SidebarBudget onNavigate={onNavigate} />}
        <ul className="space-y-1">
          {SECONDARY_NAVIGATION.map((item) => (
            <SidebarLink key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
          {onToggle && collapsed && (
            <li className="flex justify-center">
              <IconButton label={t('nav.expand')} onClick={onToggle}>
                <PanelLeftOpen className="size-[1.125rem]" aria-hidden />
              </IconButton>
            </li>
          )}
        </ul>
      </nav>

      <div className={cn('border-t border-line p-3', collapsed && 'flex justify-center')}>
        <UserMenu collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

interface SidebarLinkProps {
  item: NavigationItem;
  collapsed: boolean;
  onNavigate?: () => void;
  forceActive?: boolean;
}

function SidebarLink({ item, collapsed, onNavigate, forceActive = false }: SidebarLinkProps) {
  const { t } = useI18n();
  const label = t(item.label);
  return (
    <li className="group relative">
      <NavLink
        to={item.to}
        onClick={onNavigate}
        aria-label={collapsed ? label : undefined}
        className={({ isActive }) =>
          cn(
            'relative flex h-10 items-center gap-3 rounded-[10px] text-sm font-medium transition-colors',
            collapsed ? 'justify-center' : 'px-3',
            isActive || forceActive ? 'text-ink' : 'text-muted hover:bg-hover hover:text-ink',
          )
        }
      >
        {({ isActive }) => (
          <>
            {(isActive || forceActive) && (
              <motion.span
                layoutId={onNavigate ? 'nav-active-mobile' : 'nav-active'}
                transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                className="absolute inset-0 rounded-[10px] bg-primary-soft"
              />
            )}
            <item.icon
              className={cn('relative size-[1.125rem] shrink-0', (isActive || forceActive) && 'text-primary-ink')}
              aria-hidden
            />
            {!collapsed && <span className="relative truncate">{label}</span>}
          </>
        )}
      </NavLink>
    </li>
  );
}

/** Small budget readout, visible on every page. */
function SidebarBudget({ onNavigate }: { onNavigate?: () => void }) {
  const { state, today, convert, money } = useApp();
  const { t, date } = useI18n();
  const { monthly, warnAt } = state.budget;
  if (monthly <= 0) return null;

  const { total } = totalForMonth(state.subscriptions, today, today, convert);
  const used = total / monthly;
  const left = monthly - total;

  return (
    <Link
      to="/app/budget"
      onClick={onNavigate}
      className="mb-3 block rounded-xl border border-line p-3.5 transition-colors hover:bg-hover"
    >
      <span className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
        <span className="truncate text-muted">{t('sidebar.budget', { month: date(today, 'month') })}</span>
        <span className="font-medium tnum">{Math.round(used * 100)}%</span>
      </span>
      <Meter value={used} tone={budgetTone(used, warnAt)} label={t('budget.used')} className="mt-2 h-1.5" />
      <span className="mt-2 block text-[0.8125rem] text-muted">
        {left >= 0 ? t('budget.left', { amount: money(left) }) : t('budget.over', { amount: money(-left) })}
      </span>
    </Link>
  );
}
