import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actions?: ReactNode;
  /** Smaller artwork for use inside a card. */
  compact?: boolean;
  className?: string;
}

/** Artwork built from the Subly mark: a billing cycle with its payment dates. */
export function EmptyState({ icon: Icon, title, description, actions, compact, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'px-4 py-8' : 'px-6 py-16 sm:py-24',
        className,
      )}
    >
      <div className={cn('relative grid place-items-center', compact ? 'size-24' : 'size-40')}>
        <svg viewBox="0 0 160 160" className="absolute inset-0 size-full" fill="none" aria-hidden>
          <circle cx="80" cy="80" r="76" stroke="var(--line)" />
          <circle
            cx="80"
            cy="80"
            r="56"
            stroke="var(--line-strong)"
            strokeDasharray="2 7"
            strokeLinecap="round"
            strokeWidth="1.5"
          />
          <path d="M124 45.3A56 56 0 0 1 80 136" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="136" r="5.5" fill="var(--secondary)" stroke="var(--surface)" strokeWidth="3" />
          <circle cx="24.6" cy="72" r="4" fill="var(--line-strong)" />
          <circle cx="80" cy="4" r="4" fill="var(--line-strong)" />
          <circle cx="150" cy="109" r="4" fill="var(--line-strong)" />
        </svg>
        <span
          className={cn(
            'grid place-items-center rounded-2xl bg-primary-soft text-primary-ink',
            compact ? 'size-10 rounded-xl' : 'size-16',
          )}
        >
          <Icon className={compact ? 'size-5' : 'size-7'} strokeWidth={1.75} aria-hidden />
        </span>
      </div>
      <h3 className={cn('font-semibold', compact ? 'mt-4 text-[0.9375rem]' : 'mt-6 text-xl')}>{title}</h3>
      <p className={cn('mt-1.5 max-w-sm text-muted', compact && 'text-sm')}>{description}</p>
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
