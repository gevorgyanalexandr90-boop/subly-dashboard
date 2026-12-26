import { motion } from 'framer-motion';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 after:absolute after:-inset-2.5',
        checked ? 'bg-primary-fill' : 'bg-line-strong',
      )}
    >
      <motion.span
        initial={false}
        animate={{ x: checked ? 18 : 2 }}
        transition={{ type: 'spring', stiffness: 520, damping: 34 }}
        className="absolute top-0.5 left-0 size-5 rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

interface ToggleRowProps extends ToggleProps {
  description?: ReactNode;
}

export function ToggleRow({ description, ...toggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <div>
        <p className="text-sm font-medium">{toggle.label}</p>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      <Toggle {...toggle} />
    </div>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; icon?: ReactNode }[];
  /** Shows only the icons and keeps the labels for screen readers. */
  iconOnly?: boolean;
  className?: string;
}

export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  iconOnly,
  className,
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset className={cn('flex w-fit rounded-[10px] border border-line bg-inset p-0.5', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label
            key={option.value}
            title={iconOnly ? option.label : undefined}
            className={cn(
              'relative flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors has-focus-visible:outline-2 has-focus-visible:outline-primary',
              iconOnly ? 'w-9' : 'px-3',
              selected ? 'text-ink' : 'text-muted hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 appearance-none opacity-0"
            />
            {selected && (
              <motion.span
                layoutId={`segment-${name}`}
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                className="absolute inset-0 rounded-lg border border-line bg-raised shadow-sm"
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {option.icon}
              <span className={iconOnly ? 'sr-only' : undefined}>{option.label}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
