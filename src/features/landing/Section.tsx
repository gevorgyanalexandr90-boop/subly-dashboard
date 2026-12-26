import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SectionProps {
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, description, children, className }: SectionProps) {
  return (
    <section id={id} className={cn('mx-auto max-w-[1240px] scroll-mt-16 px-5 py-16 sm:px-8 sm:py-24', className)}>
      <header className="mb-10 max-w-2xl sm:mb-14">
        <h2 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[2.75rem]">{title}</h2>
        {description && <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}
