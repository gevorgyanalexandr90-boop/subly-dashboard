import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, useEffect, useState } from 'react';
import { Navigate, useLocation, useOutlet } from 'react-router-dom';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { CommandPalette } from '@/features/search/CommandPalette';
import { SubscriptionModals } from '@/features/subscriptions/SubscriptionModals';
import { useOverlay } from '@/hooks/useOverlay';
import { useI18n } from '@/i18n';
import { preferences } from '@/lib/storage';
import { useApp } from '@/store/AppStore';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/** Stands in for the first data request, so the loading state is visible in the demo. */
const FIRST_LOAD_MS = 650;

export function AppLayout() {
  const { state } = useApp();
  const { t } = useI18n();
  const location = useLocation();
  const outlet = useOutlet();
  const [collapsed, setCollapsed] = useState(() => preferences.get('sidebar') === 'collapsed');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), FIRST_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!state.signedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const toggleCollapsed = () => {
    preferences.set('sidebar', collapsed ? 'expanded' : 'collapsed');
    setCollapsed(!collapsed);
  };

  return (
    <SubscriptionModals>
      <a
        href="#content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-lg bg-primary-fill px-4 py-2 text-sm font-medium text-white focus:translate-y-0"
      >
        {t('nav.skip')}
      </a>
      <div className="flex min-h-dvh">
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 72 : 256 }}
          transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
          className="sticky top-0 z-30 hidden h-dvh shrink-0 border-r border-line lg:block"
        >
          <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />
        </motion.aside>
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenMenu={() => setMenuOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
          <main
            id="content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-16 outline-none sm:px-6 sm:pt-8 lg:px-8"
          >
            {loading ? (
              <PageSkeleton />
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  <Suspense fallback={<PageSkeleton />}>{outlet}</Suspense>
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </SubscriptionModals>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useOverlay(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <motion.div
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 bg-[#060914]/60 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.main')}
            tabIndex={-1}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute inset-y-0 left-0 w-[min(18rem,84vw)] border-r border-line shadow-pop outline-none"
          >
            <Sidebar onNavigate={onClose} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
