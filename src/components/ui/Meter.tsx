import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

export type MeterTone = 'primary' | 'warning' | 'danger' | 'success';

const FILLS: Record<MeterTone, string> = {
  primary: 'bg-primary',
  warning: 'bg-warning',
  danger: 'bg-danger',
  success: 'bg-success',
};

interface MeterProps {
  /** 0 to 1. Values above 1 fill the bar. */
  value: number;
  /** Extra share drawn with a hatched fill after `value`. */
  pending?: number;
  tone?: MeterTone;
  label: string;
  className?: string;
}

export function Meter({ value, pending = 0, tone = 'primary', label, className }: MeterProps) {
  const filled = Math.min(1, Math.max(0, value));
  const extra = Math.min(1 - filled, Math.max(0, pending));
  const transition = { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } as const;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((filled + extra) * 100)}
      className={cn('flex h-2 gap-0.5 overflow-hidden rounded-full bg-hover', className)}
    >
      <motion.span
        initial={{ width: 0 }}
        animate={{ width: `${filled * 100}%` }}
        transition={transition}
        className={cn('block h-full rounded-full', FILLS[tone])}
      />
      {extra > 0 && (
        <motion.span
          initial={{ width: 0 }}
          animate={{ width: `${extra * 100}%` }}
          transition={{ ...transition, delay: 0.15 }}
          className="hatch block h-full rounded-full"
        />
      )}
    </div>
  );
}

export function budgetTone(used: number, warnAt: number): MeterTone {
  if (used >= 1) return 'danger';
  return used * 100 >= warnAt ? 'warning' : 'primary';
}
