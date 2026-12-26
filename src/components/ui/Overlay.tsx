import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useOverlay } from '@/hooks/useOverlay';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { IconButton } from './Button';

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

const Backdrop = ({ onClose }: { onClose: () => void }) => (
  <motion.div
    aria-hidden
    onClick={onClose}
    className="absolute inset-0 bg-[#060914]/60 backdrop-blur-[3px]"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.18 }}
  />
);

/** Centered dialog. On phones it becomes a sheet attached to the bottom edge. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: OverlayProps & { size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useI18n();
  const ref = useOverlay(open, onClose);
  const titleId = useId();

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <Backdrop onClose={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-pop outline-none sm:max-h-[86dvh] sm:rounded-2xl',
              size === 'sm' && 'sm:max-w-md',
              size === 'md' && 'sm:max-w-xl',
              size === 'lg' && 'sm:max-w-2xl',
            )}
          >
            <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-semibold">
                  {title}
                </h2>
                {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
              </div>
              <IconButton label={t('common.close')} onClick={onClose} className="-mt-1.5 -mr-2">
                <X className="size-5" aria-hidden />
              </IconButton>
            </header>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
            {footer && (
              <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-surface px-5 py-4 sm:px-6">
                {footer}
              </footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Panel that slides in from the side of the screen. */
export function Drawer({ open, onClose, title, children, footer }: OverlayProps) {
  const { t } = useI18n();
  const ref = useOverlay(open, onClose);
  const titleId = useId();

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <Backdrop onClose={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative flex h-full w-full max-w-[460px] flex-col border-l border-line bg-surface shadow-pop outline-none"
          >
            <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6">
              <div id={titleId} className="min-w-0 flex-1">
                {title}
              </div>
              <IconButton label={t('common.close')} onClick={onClose} className="-mt-1.5 -mr-2">
                <X className="size-5" aria-hidden />
              </IconButton>
            </header>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">{children}</div>
            {footer && (
              <footer className="flex flex-wrap gap-2.5 border-t border-line px-5 py-4 sm:px-6">{footer}</footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
