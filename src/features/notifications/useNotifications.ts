import { useMemo } from 'react';
import { useI18n } from '@/i18n';
import { buildNotifications, type AppNotification } from '@/lib/notifications';
import { useApp } from '@/store/AppStore';

export function useNotifications(): AppNotification[] {
  const { state, today, convert, money } = useApp();
  const i18n = useI18n();
  return useMemo(
    () => buildNotifications({ state, today, convert, money, i18n }),
    [state, today, convert, money, i18n],
  );
}
