import { ChartColumn, Table2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

export interface ChartTable {
  columns: string[];
  rows: (string | number)[][];
}

interface ChartCardProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** The same data as a table, for exact values and screen readers. */
  table: ChartTable;
  legend?: ReactNode;
  className?: string;
  /** Smallest plot height. The plot grows to fill a taller row. */
  height?: number;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  actions,
  table,
  legend,
  className,
  height = 280,
  children,
}: ChartCardProps) {
  const { t } = useI18n();
  const [showTable, setShowTable] = useState(false);
  const Icon = showTable ? ChartColumn : Table2;

  return (
    <Card className={cn('flex flex-col', className)}>
      <header className="mb-5 flex flex-wrap items-start gap-x-2 gap-y-3">
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="max-sm:order-last max-sm:w-full">{actions}</div>}
        <IconButton
          label={t(showTable ? 'chart.showChart' : 'chart.showTable')}
          aria-pressed={showTable}
          onClick={() => setShowTable((v) => !v)}
          className="size-9 max-sm:-mt-1.5 max-sm:-mr-2"
        >
          <Icon className="size-[1.125rem]" aria-hidden />
        </IconButton>
      </header>
      {legend && !showTable && <div className="mb-4">{legend}</div>}
      {showTable ? (
        <div className="scrollbar-thin overflow-auto" style={{ maxHeight: height + 40 }}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-line text-muted">
                {table.columns.map((column, i) => (
                  <th
                    key={column}
                    scope="col"
                    className={cn('py-2 pr-4 font-medium last:pr-0', i === 0 ? 'text-left' : 'text-right')}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {table.rows.map((row) => (
                <tr key={String(row[0])}>
                  {row.map((cell, i) => (
                    <td
                      key={table.columns[i]}
                      className={cn('py-2 pr-4 last:pr-0', i === 0 ? 'font-medium' : 'text-right tnum')}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="img" aria-label={title} style={{ minHeight: height }} className="relative -ml-1 min-w-0 flex-1">
          <div className="absolute inset-0">{children}</div>
        </div>
      )}
    </Card>
  );
}

export function LegendItem({ color, label, hatched }: { color?: string; label: string; hatched?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
      <span
        aria-hidden
        className={cn('size-2.5 rounded-[3px]', hatched && 'hatch')}
        style={hatched ? undefined : { background: color }}
      />
      {label}
    </span>
  );
}
