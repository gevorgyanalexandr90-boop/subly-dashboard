import { cn } from '@/lib/cn';

/** The mark is one billing cycle: the gap is today, the dot is the next payment. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)} aria-hidden>
      <rect width="32" height="32" rx="9.5" fill="#7C5CFC" />
      <path d="M22.1 9.4A9 9 0 1 0 25 16" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3" fill="#22D3EE" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-[1.1875rem] font-semibold tracking-[-0.03em]">Subly</span>
    </span>
  );
}
