import { CalendarDays, CalendarOff } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { WorkspaceEmpty } from '@/components/ui/WorkspaceEmpty';
import { ChargeList } from '@/features/calendar/ChargeList';
import { MonthNavigation } from '@/features/calendar/MonthNavigation';
import { useMonthCharges } from '@/features/calendar/useMonthCharges';
import { useI18n } from '@/i18n';
import { sumCharges, totalForMonth, upcomingCharges } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { addDays, daysBetween, isSameDay, isSameMonth, startOfMonth, toISO } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import type { Charge } from '@/types';

const ARROW_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export function CalendarPage() {
  const { state, today, convert, money } = useApp();
  const { t, date, locale, relativeDay } = useI18n();
  const [month, setMonth] = useState(() => startOfMonth(today));
  const [selected, setSelected] = useState(today);
  const gridRef = useRef<HTMLDivElement>(null);
  const { days, byDay } = useMonthCharges(month);

  const totals = totalForMonth(state.subscriptions, month, today, convert);
  const due = byDay.get(toISO(selected)) ?? [];

  const select = (day: Date) => {
    setSelected(day);
    if (!isSameMonth(day, month)) setMonth(startOfMonth(day));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const day = addDays(selected, step);
    select(day);
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-day="${toISO(day)}"]`)?.focus());
  };

  if (state.subscriptions.length === 0) {
    return (
      <>
        <PageHeader title={t('nav.calendar')} />
        <WorkspaceEmpty icon={CalendarDays} title={t('empty.calendar')} description={t('empty.calendarBody')} />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('nav.calendar')} description={t('calendar.description')} />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_21rem] xl:gap-6">
        <Card className="p-3 sm:p-6">
          <header className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 px-2 sm:px-0">
            <h2 className="text-lg font-semibold sm:text-xl">{date(month, 'monthYear')}</h2>
            <p className="text-sm text-muted max-sm:order-last max-sm:w-full">
              {totals.scheduled > 0 && totals.paid > 0
                ? t('calendar.split', { paid: money(totals.paid), left: money(totals.scheduled) })
                : t('calendar.total', { amount: money(totals.total) })}
            </p>
            <div className="ml-auto flex items-center gap-1">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => select(today)}
                disabled={isSameDay(selected, today) && isSameMonth(month, today)}
              >
                {t('date.today')}
              </Button>
              <MonthNavigation month={month} onChange={setMonth} />
            </div>
          </header>

          <div className="grid grid-cols-7 border-b border-line text-[0.8125rem] text-muted" aria-hidden>
            {days.slice(0, 7).map((day) => (
              <span key={day.getDay()} className="px-2 pb-2.5 max-sm:text-center">
                {new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day)}
              </span>
            ))}
          </div>
          <div ref={gridRef} className="grid grid-cols-7" onKeyDown={onKeyDown}>
            {days.map((day, i) => (
              <DayCell
                key={toISO(day)}
                day={day}
                charges={byDay.get(toISO(day)) ?? []}
                outside={!isSameMonth(day, month)}
                selected={isSameDay(day, selected)}
                focusable={isSameDay(day, selected) || (i === 0 && !days.some((d) => isSameDay(d, selected)))}
                onSelect={() => select(day)}
              />
            ))}
          </div>
        </Card>

        <div className="grid gap-5 md:max-xl:grid-cols-2 xl:sticky xl:top-24 xl:gap-6">
          <Card>
            <h2 className="text-base font-semibold">{date(selected, 'weekday')}</h2>
            <p className="mt-0.5 text-sm text-muted">
              {due.length > 0
                ? t('calendar.dayTotal', { amount: money(sumCharges(due, convert)) })
                : selected >= today
                  ? relativeDay(daysBetween(today, selected))
                  : t('calendar.past')}
            </p>
            <div className="mt-3 border-t border-line pt-3">
              {due.length > 0 ? (
                <ChargeList charges={due} showStatus />
              ) : (
                <EmptyState
                  compact
                  icon={CalendarOff}
                  title={t('calendar.nothing')}
                  description={t('calendar.nothingBody')}
                />
              )}
            </div>
          </Card>
          <ComingUp onSelect={select} />
        </div>
      </div>
    </>
  );
}

/** The next few payments, whichever month is on screen. */
function ComingUp({ onSelect }: { onSelect: (day: Date) => void }) {
  const { state, today, convert, money } = useApp();
  const { t, date, relativeDay } = useI18n();
  const upcoming = upcomingCharges(state.subscriptions, today, 60).slice(0, 5);

  return (
    <Card>
      <h2 className="mb-2 text-base font-semibold">{t('calendar.comingUp')}</h2>
      {upcoming.length === 0 && <p className="text-sm text-muted">{t('calendar.nothing')}</p>}
      <ul>
        {upcoming.map((charge) => (
          <li key={charge.id}>
            <button
              type="button"
              onClick={() => onSelect(charge.date)}
              className="-mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-hover"
            >
              <ServiceLogo service={charge.subscription} size="xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{date(charge.date)}</span>
                <span className="block text-[0.8125rem] text-muted">
                  {relativeDay(daysBetween(today, charge.date))}
                </span>
              </span>
              <span className="font-medium tnum">{money(convert(charge.amount, charge.subscription.currency))}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

interface DayCellProps {
  day: Date;
  charges: Charge[];
  outside: boolean;
  selected: boolean;
  focusable: boolean;
  onSelect: () => void;
}

function DayCell({ day, charges, outside, selected, focusable, onSelect }: DayCellProps) {
  const { today, convert, money } = useApp();
  const { date } = useI18n();
  const isToday = isSameDay(day, today);
  const names = charges.map((charge) => charge.subscription.name).join(', ');

  return (
    <button
      type="button"
      data-day={toISO(day)}
      tabIndex={focusable ? 0 : -1}
      aria-pressed={selected}
      aria-label={`${date(day, 'weekday')}${names ? `: ${names}, ${money(sumCharges(charges, convert))}` : ''}`}
      onClick={onSelect}
      className={cn(
        'relative flex h-[4.5rem] flex-col items-start border-b border-line p-1 text-left transition-colors focus-visible:z-10 sm:h-26 sm:border-r sm:p-2.5 sm:nth-[7n]:border-r-0',
        selected ? 'bg-primary-soft' : 'hover:bg-hover',
        charges.length > 0 && !selected && 'bg-primary/[0.05]',
      )}
    >
      {selected && <span aria-hidden className="absolute inset-0 rounded-[3px] ring-2 ring-primary ring-inset" />}
      <span className="flex w-full items-center justify-between gap-1 max-sm:justify-center">
        <span
          className={cn(
            'grid h-6 min-w-6 place-items-center rounded-full text-[0.8125rem]',
            isToday
              ? 'bg-secondary px-1 font-semibold text-white dark:text-[#04222a]'
              : outside
                ? 'text-muted/50'
                : charges.length > 0
                  ? 'font-semibold'
                  : 'text-muted',
          )}
        >
          {day.getDate()}
        </span>
        {charges.length > 0 && (
          <span className={cn('hidden text-[0.8125rem] font-medium tnum lg:block', outside && 'opacity-50')}>
            {money(sumCharges(charges, convert))}
          </span>
        )}
      </span>
      {charges.length > 0 && (
        <span className={cn('mt-auto flex w-full items-center max-sm:justify-center', outside && 'opacity-45')}>
          {charges.slice(0, 3).map((charge, i) => (
            <ServiceLogo
              key={charge.id}
              service={charge.subscription}
              size="xs"
              className={cn(
                'ring-2 ring-surface sm:size-8 sm:rounded-[9px]',
                i > 0 && '-ml-2 max-sm:hidden',
                charge.paid && 'opacity-55 saturate-50',
              )}
            />
          ))}
          {charges.length > 3 && <span className="ml-1 text-xs text-muted max-sm:hidden">+{charges.length - 3}</span>}
          {charges.length > 1 && (
            <span className="ml-0.5 text-[0.6875rem] font-medium text-muted sm:hidden">+{charges.length - 1}</span>
          )}
        </span>
      )}
    </button>
  );
}
