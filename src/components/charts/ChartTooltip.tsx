import type { ReactNode } from 'react';

export interface TooltipRow {
  label: string;
  value: string;
  color?: string;
  /** Hatched swatch, for scheduled amounts. */
  hatched?: boolean;
}

interface TooltipCardProps {
  title: ReactNode;
  rows: TooltipRow[];
  footer?: ReactNode;
}

export function TooltipCard({ title, rows, footer }: TooltipCardProps) {
  return (
    <div className="min-w-44 rounded-xl border border-line-strong bg-raised px-3.5 py-3 text-[0.8125rem] shadow-pop">
      <p className="font-medium">{title}</p>
      <dl className="mt-1.5 space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            {row.color && (
              <span
                aria-hidden
                className={row.hatched ? 'hatch size-2.5 rounded-[3px]' : 'size-2.5 rounded-[3px]'}
                style={row.hatched ? undefined : { background: row.color }}
              />
            )}
            <dt className="text-muted">{row.label}</dt>
            <dd className="ml-auto pl-4 font-medium tnum">{row.value}</dd>
          </div>
        ))}
      </dl>
      {footer && <div className="mt-2 max-w-60 border-t border-line pt-2 text-muted">{footer}</div>}
    </div>
  );
}
