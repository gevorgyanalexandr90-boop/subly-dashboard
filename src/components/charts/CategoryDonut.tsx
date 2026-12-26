import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { categoryColor } from '@/data/categories';
import { useI18n } from '@/i18n';
import type { CategoryTotal } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/AppStore';
import type { CategoryId } from '@/types';
import { ANIMATION } from './chartTheme';

interface CategoryDonutProps {
  data: CategoryTotal[];
  centerLabel: string;
}

/** Donut and list share one hover state, so either can be used to explore the other. */
export function CategoryDonut({ data, centerLabel }: CategoryDonutProps) {
  const { money } = useApp();
  const { t, percent } = useI18n();
  const [active, setActive] = useState<CategoryId | null>(null);

  const total = data.reduce((sum, d) => sum + d.total, 0);
  const shown = data.find((d) => d.category === active);

  return (
    <div className="flex flex-col items-center gap-6 sm:max-lg:flex-row sm:max-lg:gap-10">
      <div className="relative size-[196px] shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              innerRadius={70}
              outerRadius={96}
              paddingAngle={data.length > 1 ? 1.5 : 0}
              cornerRadius={4}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              onMouseEnter={(_, index) => setActive(data[index].category)}
              onMouseLeave={() => setActive(null)}
              {...ANIMATION}
            >
              {data.map((d) => (
                <Cell
                  key={d.category}
                  fill={categoryColor(d.category)}
                  opacity={active && active !== d.category ? 0.3 : 1}
                  className="transition-opacity duration-150"
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[1.375rem] font-semibold tracking-tight">{money(shown?.total ?? total)}</span>
          <span className="max-w-24 text-[0.8125rem] leading-tight text-muted">
            {shown ? t(`category.${shown.category}`) : centerLabel}
          </span>
        </div>
      </div>
      <ul className="w-full space-y-0.5">
        {data.map((d) => (
          <li
            key={d.category}
            onMouseEnter={() => setActive(d.category)}
            onMouseLeave={() => setActive(null)}
            className={cn(
              '-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors',
              active === d.category && 'bg-hover',
            )}
          >
            <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: categoryColor(d.category) }} />
            <span className="min-w-0 flex-1 truncate">{t(`category.${d.category}`)}</span>
            <span className="text-muted tnum">{percent(d.share)}</span>
            <span className="min-w-16 text-right font-medium tnum">{money(d.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
