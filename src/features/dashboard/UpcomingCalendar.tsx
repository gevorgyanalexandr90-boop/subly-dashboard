import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { categoryColor } from '@/data/categories';
import { ChargeList } from '@/features/calendar/ChargeList';
import { MonthNavigation } from '@/features/calendar/MonthNavigation';
import { useMonthCharges } from '@/features/calendar/useMonthCharges';
import { useI18n } from '@/i18n';
import { upcomingCharges } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { isSameDay, isSameMonth, startOfMonth, toISO } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

export function UpcomingCalendar({ className }: { className?: string }) {
  const { state, today } = useApp();
  const { t, date, locale } = useI18n();
  const next = upcomingCharges(state.subscriptions, today, 60)[0]?.date ?? today;
  const [month, setMonth] = useState(() => startOfMonth(next));
  const [selected, setSelected] = useState(next);
  const { days, byDay } = useMonthCharges(month);
  const due = byDay.get(toISO(selected)) ?? [];

  return (
    <Card className={cn('flex flex-col', className)}>
      <header className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{date(month, 'monthYear')}</h2>
        <MonthNavigation month={month} onChange={setMonth} />
      </header>

      <div className="grid grid-cols-7 text-center text-xs text-muted" aria-hidden>
        {days.slice(0, 7).map((day) => (
          <span key={day.getDay()} className="pb-2">
            {new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(day)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map((day) => {
          const charges = byDay.get(toISO(day)) ?? [];
          const outside = !isSameMonth(day, month);
          const isSelected = isSameDay(day, selected);
          return (
            <button
              key={toISO(day)}
              type="button"
              onClick={() => setSelected(day)}
              aria-pressed={isSelected}
              aria-label={`${date(day, 'weekday')}${charges.length ? `: ${charges.map((c) => c.subscription.name).join(', ')}` : ''}`}
              className={cn(
                'relative mx-auto flex size-10 flex-col items-center justify-center rounded-xl text-[0.8125rem] transition-colors',
                isSelected
                  ? 'bg-primary-fill font-medium text-white'
                  : charges.length
                    ? 'bg-primary-soft font-medium hover:bg-primary/30'
                    : 'hover:bg-hover',
                outside && !isSelected && 'opacity-35',
                isSameDay(day, today) && !isSelected && 'ring-1 ring-secondary ring-inset',
              )}
            >
              {day.getDate()}
              {charges.length > 0 && (
                <span className="absolute bottom-1.5 flex gap-0.5" aria-hidden>
                  {charges.slice(0, 3).map((charge) => (
                    <span
                      key={charge.id}
                      className="size-1 rounded-full"
                      style={{ background: isSelected ? '#fff' : categoryColor(charge.subscription.category) }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex-1 border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-medium">{date(selected, 'weekday')}</h3>
          <Link to="/app/calendar" className="rounded text-sm font-medium text-primary-ink hover:underline">
            {t('calendar.open')}
          </Link>
        </div>
        {due.length > 0 ? (
          <ChargeList charges={due} />
        ) : (
          <p className="py-3 text-sm text-muted">{t('calendar.nothing')}</p>
        )}
      </div>
    </Card>
  );
}
