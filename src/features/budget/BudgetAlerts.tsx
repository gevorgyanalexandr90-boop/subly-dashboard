import { CircleCheck, Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Card, CardHeader } from '@/components/ui/Card';
import { CATEGORY_IDS } from '@/data/categories';
import { useI18n } from '@/i18n';
import { totalForMonth, type MonthTotal } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { addMonths, startOfMonth } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

type Level = 'over' | 'near' | 'info' | 'ok';

interface Alert {
  id: string;
  level: Level;
  title: string;
  body: string;
}

const LEVELS: Record<Level, { icon: LucideIcon; tone: string }> = {
  over: { icon: OctagonAlert, tone: 'text-danger-ink bg-danger-soft' },
  near: { icon: TriangleAlert, tone: 'text-warning-ink bg-warning-soft' },
  info: { icon: Info, tone: 'text-primary-ink bg-primary-soft' },
  ok: { icon: CircleCheck, tone: 'text-success-ink bg-success-soft' },
};

/** Live alerts for this month, category limits and the next three months. */
export function BudgetAlerts({ month, className }: { month: MonthTotal; className?: string }) {
  const { t } = useI18n();
  const alerts = useAlerts(month);
  return (
    <Card className={className}>
      <CardHeader title={t('budget.alerts')} />
      <ul className="space-y-4">
        {alerts.map((alert) => {
          const { icon: Icon, tone } = LEVELS[alert.level];
          return (
            <li key={alert.id} className="flex gap-3.5">
              <span className={cn('grid size-9 shrink-0 place-items-center rounded-[10px]', tone)}>
                <Icon className="size-4.5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium">{alert.title}</p>
                <p className="mt-0.5 text-sm text-muted">{alert.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function useAlerts(month: MonthTotal): Alert[] {
  const { state, today, convert, money } = useApp();
  const { t, date, percent } = useI18n();
  const { subscriptions, budget } = state;

  return useMemo(() => {
    const alerts: Alert[] = [];
    const used = month.total / budget.monthly;
    const name = date(month.month, 'month');

    if (used > 1) {
      alerts.push({
        id: 'month',
        level: 'over',
        title: t('notify.overBudget'),
        body: t('alert.over', { month: name, amount: money(month.total - budget.monthly) }),
      });
    } else if (used * 100 >= budget.warnAt) {
      alerts.push({
        id: 'month',
        level: 'near',
        title: t('notify.nearBudget', { percent: percent(used) }),
        body: t('alert.near', { month: name, amount: money(budget.monthly - month.total) }),
      });
    } else {
      alerts.push({
        id: 'month',
        level: 'ok',
        title: t('alert.onTrack'),
        body: t('alert.onTrackBody', { month: name, amount: money(budget.monthly - month.total) }),
      });
    }

    for (const id of CATEGORY_IDS) {
      const limit = budget.categoryLimits[id];
      if (limit && month.byCategory[id] > limit) {
        alerts.push({
          id: `category-${id}`,
          level: 'near',
          title: t('alert.category', { name: t(`category.${id}`) }),
          body: t('alert.categoryBody', { spent: money(month.byCategory[id]), limit: money(limit) }),
        });
      }
    }

    for (let i = 1; i <= 3; i++) {
      const ahead = totalForMonth(subscriptions, addMonths(startOfMonth(today), i), today, convert);
      if (ahead.total > budget.monthly) {
        alerts.push({
          id: `ahead-${i}`,
          level: 'info',
          title: t('alert.ahead', { month: date(ahead.month, 'month') }),
          body: t('alert.aheadBody', { total: money(ahead.total), amount: money(ahead.total - budget.monthly) }),
        });
        break;
      }
    }
    return alerts;
  }, [month, budget, subscriptions, today, convert, money, t, date, percent]);
}
