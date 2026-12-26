import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { usePopover } from '@/hooks/usePopover';
import { cn } from '@/lib/cn';

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  /** Draws a line above this item. */
  separated?: boolean;
}

interface MenuProps {
  items: MenuItem[];
  trigger: (props: { 'aria-expanded': boolean; 'aria-haspopup': 'menu'; onClick: () => void }) => ReactNode;
  header?: ReactNode;
  placement?: 'bottom-end' | 'top-start';
  className?: string;
}

export const popoverMotion = {
  initial: { opacity: 0, scale: 0.97, y: -4 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98, y: -2 },
  transition: { duration: 0.14, ease: 'easeOut' },
} as const;

export function Menu({ items, trigger, header, placement = 'bottom-end', className }: MenuProps) {
  const { open, toggle, close, ref } = usePopover();

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const index = options.indexOf(document.activeElement as HTMLElement);
    const target =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : event.key === 'ArrowDown'
            ? (index + 1) % options.length
            : (index - 1 + options.length) % options.length;
    options[target]?.focus();
  };

  return (
    <div ref={ref} className={cn('relative', className)} onKeyDown={open ? onKeyDown : undefined}>
      {trigger({ 'aria-expanded': open, 'aria-haspopup': 'menu', onClick: toggle })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            {...popoverMotion}
            className={cn(
              'absolute z-30 w-56 rounded-xl border border-line-strong bg-raised p-1.5 shadow-pop',
              placement === 'bottom-end' && 'top-full right-0 mt-1.5 origin-top-right',
              placement === 'top-start' && 'bottom-full left-0 mb-1.5 origin-bottom-left',
            )}
          >
            {header}
            {items.map((item) => (
              <div
                key={item.label}
                role="none"
                className={item.separated ? 'mt-1.5 border-t border-line pt-1.5' : undefined}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  className={cn(
                    'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-hover focus-visible:bg-hover focus-visible:outline-none [&>svg]:size-4 [&>svg]:shrink-0',
                    item.danger ? 'text-danger-ink' : 'text-ink [&>svg]:text-muted',
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
