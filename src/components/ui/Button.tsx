import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'onPrimary' | 'onPrimaryOutline';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-primary-fill text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_8px_20px_-10px_rgb(124_92_252/0.9)] hover:bg-primary',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-hover hover:border-muted/60',
  ghost: 'text-muted hover:bg-hover hover:text-ink',
  danger: 'bg-danger-soft text-danger-ink hover:bg-danger hover:text-white',
  onPrimary: 'bg-white text-[#2b1a78] hover:bg-white/90',
  onPrimaryOutline: 'border border-white/45 text-white hover:bg-white/15',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 gap-1.5 rounded-lg px-3 text-sm',
  md: 'h-10 gap-2 rounded-[10px] px-4 text-sm',
  lg: 'h-12 gap-2 rounded-xl px-6 text-[0.9375rem]',
};

const BASE =
  'inline-flex shrink-0 select-none items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,scale] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55';

export const buttonStyles = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cn(BASE, VARIANTS[variant], SIZES[size], className);

interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant,
  size,
  loading,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles(variant, size, className as string)} {...props} />;
}

interface IconButtonProps extends ComponentProps<'button'> {
  /** Read by screen readers and shown as a tooltip. */
  label: string;
}

export function IconButton({ label, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-grid size-10 shrink-0 place-items-center rounded-[10px] text-muted transition-colors hover:bg-hover hover:text-ink disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
      {...props}
    />
  );
}
