import { ChevronDown, CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

const CONTROL =
  'w-full rounded-[10px] border border-line-strong bg-inset text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/80 hover:border-muted/60 focus:border-primary focus:shadow-[0_0_0_3px_var(--primary-soft)] aria-invalid:border-danger aria-invalid:focus:shadow-[0_0_0_3px_var(--danger-soft)] text-base sm:text-sm';

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  className?: string;
  /** Receives the ids and state to spread onto the control. */
  children: (control: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
}

export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? noteId : undefined })}
      {error ? (
        <p id={noteId} className="mt-1.5 flex items-center gap-1.5 text-[0.8125rem] text-danger-ink">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        hint && (
          <p id={noteId} className="mt-1.5 text-[0.8125rem] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

interface InputProps extends ComponentProps<'input'> {
  leading?: ReactNode;
}

export function Input({ className, leading, ...props }: InputProps) {
  if (!leading) return <input className={cn(CONTROL, 'h-11 px-3 sm:h-10', className)} {...props} />;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-sm text-muted">
        {leading}
      </span>
      <input className={cn(CONTROL, 'h-11 pr-3 pl-10 sm:h-10', className)} {...props} />
    </div>
  );
}

export function PasswordInput({ className, ...props }: ComponentProps<'input'>) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={cn(CONTROL, 'h-11 pr-11 pl-3 sm:h-10', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-[10px] text-muted hover:text-ink"
      >
        <Icon className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(CONTROL, 'min-h-20 resize-y px-3 py-2.5', className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className={cn('relative', className)}>
      <select
        className={cn(CONTROL, 'h-11 appearance-none truncate pr-9 pl-3 sm:h-10 [&>option]:bg-raised')}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
    </div>
  );
}
