import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck, Info, X } from 'lucide-react';
import { createContext, use, useCallback, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '@/i18n';

interface ToastOptions {
  tone?: 'success' | 'info';
  action?: { label: string; onClick: () => void };
}

interface ToastEntry extends ToastOptions {
  id: number;
  message: string;
}

type ShowToast = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ShowToast>(() => {});

export const useToast = () => use(ToastContext);

const VISIBLE_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);

  const remove = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const show = useCallback<ShowToast>(
    (message, options) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, message, ...options }]);
      window.setTimeout(() => remove(id), VISIBLE_MS);
    },
    [remove],
  );

  return (
    <ToastContext value={show}>
      {children}
      {createPortal(
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-center gap-2 sm:right-6 sm:bottom-6 sm:left-auto sm:items-end"
        >
          <AnimatePresence mode="popLayout">
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-line-strong bg-raised py-2 pr-2 pl-4 text-sm shadow-pop sm:w-auto"
              >
                {toast.tone === 'info' ? (
                  <Info className="size-4.5 shrink-0 text-primary-ink" aria-hidden />
                ) : (
                  <CircleCheck className="size-4.5 shrink-0 text-success-ink" aria-hidden />
                )}
                <span className="min-w-0 flex-1 py-1.5">{toast.message}</span>
                {toast.action && (
                  <button
                    type="button"
                    className="h-8 rounded-lg px-2.5 font-medium text-primary-ink hover:bg-hover"
                    onClick={() => {
                      toast.action?.onClick();
                      remove(toast.id);
                    }}
                  >
                    {toast.action.label}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t('common.close')}
                  className="grid size-8 place-items-center rounded-lg text-muted hover:bg-hover hover:text-ink"
                  onClick={() => remove(toast.id)}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </ToastContext>
  );
}
