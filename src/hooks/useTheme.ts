import { useEffect } from 'react';
import { useApp } from '@/store/AppStore';
import { useMediaQuery } from './useMediaQuery';

/** The theme on screen, with "system" resolved. */
export function useIsDark(): boolean {
  const { theme } = useApp().state.settings;
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  return theme === 'dark' || (theme === 'system' && systemDark);
}

/** Keeps the `dark` class on <html> in sync. Call once, at the top of the app. */
export function useApplyTheme(): void {
  const dark = useIsDark();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1020' : '#F4F5FB');
  }, [dark]);
}

export function useToggleTheme(): () => void {
  const { dispatch } = useApp();
  const dark = useIsDark();
  return () => dispatch({ type: 'settings/updated', patch: { theme: dark ? 'light' : 'dark' } });
}
