import { Moon, Plus, Search, Sun } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { MAIN_NAVIGATION, SECONDARY_NAVIGATION } from '@/components/layout/navigation';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useOverlay } from '@/hooks/useOverlay';
import { useIsDark, useToggleTheme } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';

interface Command {
  id: string;
  group: string;
  label: string;
  keywords?: string;
  detail?: string;
  icon: ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

/** Search across subscriptions, pages and actions. Opens with Ctrl K or ⌘K. */
export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { t } = useI18n();
  const ref = useOverlay(open, onClose);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-center px-3 pt-[10vh] sm:pt-[14vh]">
          <motion.div
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 bg-[#060914]/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={t('search.open')}
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="relative h-fit max-h-[70dvh] w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-raised shadow-pop"
          >
            <PaletteBody onClose={onClose} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { state, convert, money } = useApp();
  const { add, openDetails } = useSubscriptionActions();
  const navigate = useNavigate();
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const commands = useMemo<Command[]>(
    () => [
      ...state.subscriptions.map((s) => ({
        id: s.id,
        group: t('nav.subscriptions'),
        label: s.name,
        keywords: t(`category.${s.category}`),
        detail: `${money(convert(s.price, s.currency))} ${t(`per.${s.cycle}`)}`,
        icon: <ServiceLogo service={s} size="xs" />,
        run: () => openDetails(s),
      })),
      { id: 'add', group: t('search.actions'), label: t('form.addTitle'), icon: <Plus className="size-4" />, run: add },
      {
        id: 'theme',
        group: t('search.actions'),
        label: t(dark ? 'theme.toLight' : 'theme.toDark'),
        icon: dark ? <Sun className="size-4" /> : <Moon className="size-4" />,
        run: toggleTheme,
      },
      ...[...MAIN_NAVIGATION, ...SECONDARY_NAVIGATION].map((item) => ({
        id: item.to,
        group: t('search.pages'),
        label: t(item.label),
        icon: <item.icon className="size-4" />,
        run: () => void navigate(item.to),
      })),
    ],
    [add, convert, dark, money, navigate, openDetails, state.subscriptions, t, toggleTheme],
  );

  const term = query.trim().toLowerCase();
  const results = commands.filter((c) => `${c.label} ${c.keywords ?? ''}`.toLowerCase().includes(term));

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (command: Command) => {
    onClose();
    // Let this dialog hand focus back before the next one opens.
    window.setTimeout(command.run, 0);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') setActive((i) => Math.min(i + 1, results.length - 1));
    else if (event.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
    else if (event.key === 'Enter' && results[active]) run(results[active]);
    else return;
    event.preventDefault();
  };

  return (
    <div className="flex max-h-[70dvh] flex-col" onKeyDown={onKeyDown}>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
        <Search className="size-[1.125rem] text-muted" aria-hidden />
        <input
          data-autofocus
          role="combobox"
          aria-expanded="true"
          aria-controls="command-results"
          aria-activedescendant={results[active] ? `command-${active}` : undefined}
          aria-label={t('search.open')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          placeholder={t('search.placeholder')}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <kbd className="rounded-md border border-line px-1.5 font-sans text-xs text-muted">Esc</kbd>
      </div>
      <ul
        ref={listRef}
        id="command-results"
        role="listbox"
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-2"
      >
        {results.length === 0 && (
          <li className="px-3 py-8 text-center text-sm text-muted">{t('search.none', { query })}</li>
        )}
        {results.map((command, i) => (
          <li key={command.id} role="presentation">
            {command.group !== results[i - 1]?.group && (
              <p className="px-3 pt-3 pb-1.5 text-[0.8125rem] text-muted">{command.group}</p>
            )}
            <button
              id={`command-${i}`}
              type="button"
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              onPointerMove={() => setActive(i)}
              onClick={() => run(command)}
              className={cn(
                'flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm',
                i === active && 'bg-primary-soft',
              )}
            >
              <span className="grid w-6 shrink-0 place-items-center text-muted">{command.icon}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{command.label}</span>
              {command.detail && <span className="text-muted tnum">{command.detail}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
