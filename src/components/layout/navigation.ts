import {
  CalendarDays,
  ChartNoAxesColumn,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  PiggyBank,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import type { TranslationKey } from '@/i18n';

export interface NavigationItem {
  to: string;
  label: TranslationKey;
  icon: LucideIcon;
}

export const MAIN_NAVIGATION: NavigationItem[] = [
  { to: '/app/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/app/subscriptions', label: 'nav.subscriptions', icon: CreditCard },
  { to: '/app/analytics', label: 'nav.analytics', icon: ChartNoAxesColumn },
  { to: '/app/calendar', label: 'nav.calendar', icon: CalendarDays },
  { to: '/app/budget', label: 'nav.budget', icon: PiggyBank },
];

export const SECONDARY_NAVIGATION: NavigationItem[] = [
  { to: '/app/settings', label: 'nav.settings', icon: Settings },
  { to: '/app/help', label: 'nav.help', icon: CircleHelp },
];
