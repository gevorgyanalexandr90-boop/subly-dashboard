import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellRing, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { popoverMotion } from '@/components/ui/Menu';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { usePopover } from '@/hooks/usePopover';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import type { AppNotification } from '@/lib/notifications';
import { useApp } from '@/store/AppStore';
import { NotificationIcon } from './NotificationIcon';
import { useNotifications } from './useNotifications';

export function NotificationsMenu() {
  const { dispatch } = useApp();
  const { t, tn } = useI18n();
  const navigate = useNavigate();
  const { openDetails } = useSubscriptionActions();
  const { open, toggle, close, ref } = usePopover();
  const notifications = useNotifications();
  const unread = notifications.filter((item) => !item.read);

  const markRead = (ids: string[]) => dispatch({ type: 'notifications/read', ids });

  const openNotification = (item: AppNotification) => {
    markRead([item.id]);
    close();
    if (item.subscription) openDetails(item.subscription);
    else navigate('/app/budget');
  };

  return (
    <div ref={ref} className="sm:relative">
      <IconButton
        label={unread.length > 0 ? tn('notify.unread', unread.length) : t('notify.title')}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={toggle}
      >
        <Bell className="size-[1.125rem]" aria-hidden />
        {unread.length > 0 && (
          <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary-fill px-1 text-[0.625rem] leading-none font-semibold text-white ring-2 ring-bg">
            {unread.length}
          </span>
        )}
      </IconButton>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t('notify.title')}
            {...popoverMotion}
            className="absolute inset-x-3 top-[3.75rem] z-30 flex max-h-[min(36rem,calc(100dvh-5rem))] origin-top-right flex-col overflow-hidden rounded-2xl border border-line-strong bg-raised shadow-pop sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[25rem]"
          >
            <header className="flex h-13 shrink-0 items-center justify-between border-b border-line pr-2 pl-4">
              <h2 className="text-sm font-semibold">{t('notify.title')}</h2>
              {unread.length > 0 && (
                <button
                  type="button"
                  onClick={() => markRead(unread.map((item) => item.id))}
                  className="h-8 rounded-lg px-2.5 text-sm font-medium text-primary-ink hover:bg-hover"
                >
                  {t('notify.markAll')}
                </button>
              )}
            </header>
            {notifications.length === 0 ? (
              <EmptyState compact icon={BellRing} title={t('notify.empty')} description={t('notify.emptyBody')} />
            ) : (
              <ul className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-1.5">
                <AnimatePresence initial={false}>
                  {notifications.map((item) => (
                    <motion.li
                      key={item.id}
                      layout="position"
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="group relative overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => openNotification(item)}
                        className="flex w-full gap-3 rounded-xl py-3 pr-11 pl-3 text-left transition-colors hover:bg-hover"
                      >
                        <NotificationIcon item={item} />
                        <span className="min-w-0 flex-1">
                          <span className={cn('block text-sm', item.read ? 'text-muted' : 'font-medium')}>
                            {item.title}
                            {!item.read && (
                              <span
                                className="ml-1.5 inline-block size-1.5 rounded-full bg-primary align-middle"
                                aria-hidden
                              />
                            )}
                          </span>
                          <span className="mt-0.5 block text-[0.8125rem] text-muted">{item.body}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={t('notify.dismiss')}
                        title={t('notify.dismiss')}
                        onClick={() => dispatch({ type: 'notifications/dismissed', id: item.id })}
                        className="absolute top-2.5 right-2 grid size-8 place-items-center rounded-lg text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:bg-hover hover:text-ink focus-visible:opacity-100 pointer-coarse:opacity-100"
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
