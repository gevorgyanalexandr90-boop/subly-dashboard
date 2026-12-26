import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

interface AccordionProps {
  items: { question: string; answer: string }[];
  className?: string;
}

export function Accordion({ items, className }: AccordionProps) {
  const [open, setOpen] = useState<string | null>(items[0]?.question ?? null);
  const id = useId();
  return (
    <div className={cn('divide-y divide-line', className)}>
      {items.map(({ question, answer }, i) => {
        const expanded = open === question;
        return (
          <div key={question}>
            <h3 className="tracking-normal">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(expanded ? null : question)}
                className="flex w-full items-center justify-between gap-6 rounded-lg py-4.5 text-left font-medium"
              >
                {question}
                <Plus
                  className={cn(
                    'size-5 shrink-0 text-muted transition-transform duration-200',
                    expanded && 'rotate-45 text-primary-ink',
                  )}
                  aria-hidden
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  id={`${id}-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[68ch] pr-8 pb-5 text-muted">{answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
