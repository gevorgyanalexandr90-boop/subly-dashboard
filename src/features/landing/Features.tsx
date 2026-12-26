import type { ReactNode } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { BudgetOverview } from '@/features/budget/BudgetOverview';
import { UpcomingCalendar } from '@/features/dashboard/UpcomingCalendar';
import { NotificationIcon } from '@/features/notifications/NotificationIcon';
import { useNotifications } from '@/features/notifications/useNotifications';
import { SubscriptionCard } from '@/features/subscriptions/SubscriptionCard';
import { useI18n } from '@/i18n';
import { costEvents, totalForMonth } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { addMonths, fromISO } from '@/lib/dates';
import { useApp } from '@/store/AppStore';
import { PreviewStore } from './PreviewStore';
import { Section } from './Section';

export function Features() {
  return (
    <Section
      id="features"
      title="Know before you pay, not after"
      description="Most subscriptions renew quietly. Subly turns them into dates you can see, totals you can trust and warnings that arrive in time."
    >
      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <Feature
          className="lg:col-span-5"
          title="Every renewal on one calendar"
          body="Pick a day to see what is due. Yearly plans get an early heads-up, a month before they renew."
        >
          <UpcomingCalendar className="shadow-none" />
          <Reminders />
        </Feature>
        <div className="grid gap-5 lg:col-span-7 lg:grid-rows-[auto_1fr] lg:gap-6">
          <Feature
            title="Price rises, spelled out"
            body="Subly keeps the old price next to the new one, so a small increase never slips by."
          >
            <PriceRises />
          </Feature>
          <Feature
            title="A budget that warns you early"
            body="See what is paid, what is still to come this month and how much room is left."
          >
            <BudgetPreview />
          </Feature>
        </div>
        <Feature
          className="lg:col-span-12"
          title="All your plans, side by side"
          body="Search, filter by category, sort by price or next payment, and pause the ones you are not using."
        >
          <CardsPreview />
        </Feature>
      </div>
    </Section>
  );
}

function Feature({
  title,
  body,
  children,
  className,
}: {
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn('flex min-w-0 flex-col rounded-3xl border border-line bg-sidebar p-5 sm:p-7', className)}>
      <h3 className="text-xl font-semibold tracking-[-0.025em]">{title}</h3>
      <p className="mt-2 max-w-[56ch] text-muted">{body}</p>
      <div className="mt-6 flex-1">
        <PreviewStore>{children}</PreviewStore>
      </div>
    </article>
  );
}

/** The two reminders that matter most: a yearly renewal and a trial about to end. */
function Reminders() {
  const reminders = useNotifications()
    .filter((item) => item.kind === 'renewal' || item.kind === 'trial')
    .slice(0, 2);
  return (
    <ul className="mt-4 space-y-3">
      {reminders.map((item) => (
        <li key={item.id} className="flex gap-3.5 rounded-2xl border border-line bg-surface p-4">
          <NotificationIcon item={item} />
          <span className="min-w-0">
            <span className="block text-sm font-medium">{item.title}</span>
            <span className="mt-0.5 block text-[0.8125rem] text-muted">{item.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function PriceRises() {
  const { state, today, money } = useApp();
  const { date } = useI18n();
  const rises = costEvents(state.subscriptions, addMonths(today, -20), today)
    .filter((event) => event.type === 'increase')
    .slice(0, 3);
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-5">
      {rises.map(({ subscription, from = 0, to = 0, date: day }) => (
        <li key={`${subscription.id}-${to}`} className="flex items-center gap-3.5 py-3.5 text-sm">
          <ServiceLogo service={subscription} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{subscription.name}</span>
            <span className="block text-[0.8125rem] text-muted">since {date(day, 'medium')}</span>
          </span>
          <span className="text-right tnum">
            <span className="block">
              <span className="mr-2.5 text-muted line-through max-sm:hidden">{money(from)}</span>
              <span className="font-medium">{money(to)}</span>
            </span>
            <span className="block text-[0.8125rem] font-medium text-warning-ink">+{money(to - from)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function BudgetPreview() {
  const { state, today, convert } = useApp();
  return <BudgetOverview month={totalForMonth(state.subscriptions, today, today, convert)} className="shadow-none" />;
}

function CardsPreview() {
  const { state } = useApp();
  const shown = [...state.subscriptions]
    .sort((a, b) => fromISO(a.billingDate).getTime() - fromISO(b.billingDate).getTime())
    .slice(0, 4);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {shown.map((subscription, i) => (
        <div key={subscription.id} className={i > 1 ? 'max-sm:hidden' : undefined}>
          <SubscriptionCard subscription={subscription} />
        </div>
      ))}
    </div>
  );
}
