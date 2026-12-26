import { PiggyBank, Target } from 'lucide-react';
import { useMemo } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { WorkspaceEmpty } from '@/components/ui/WorkspaceEmpty';
import { BudgetAlerts } from '@/features/budget/BudgetAlerts';
import { BudgetForm } from '@/features/budget/BudgetForm';
import { BudgetHistoryChart } from '@/features/budget/BudgetHistoryChart';
import { BudgetOverview } from '@/features/budget/BudgetOverview';
import { CategoryLimits } from '@/features/budget/CategoryLimits';
import { useI18n } from '@/i18n';
import { monthlyRunRate, totalForMonth } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';

export function BudgetPage() {
  const { state, today, convert } = useApp();
  const { t } = useI18n();
  const month = useMemo(
    () => totalForMonth(state.subscriptions, today, today, convert),
    [state.subscriptions, today, convert],
  );
  const hasBudget = state.budget.monthly > 0;

  if (state.subscriptions.length === 0) {
    return (
      <>
        <PageHeader title={t('nav.budget')} />
        <WorkspaceEmpty icon={PiggyBank} title={t('empty.budget')} description={t('empty.budgetBody')} />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('nav.budget')} description={t('budget.description')} />
      <div className="grid gap-5 lg:grid-cols-[1.75fr_1fr] lg:gap-6">
        {hasBudget ? (
          <BudgetOverview month={month} />
        ) : (
          <Card>
            <EmptyState
              icon={Target}
              title={t('budget.none')}
              description={t('budget.noneBody')}
              className="py-8 sm:py-10"
            />
          </Card>
        )}
        <BudgetForm monthlyCost={monthlyRunRate(state.subscriptions, convert)} />
        {hasBudget && (
          <>
            <BudgetHistoryChart />
            <BudgetAlerts month={month} />
          </>
        )}
        <CategoryLimits month={month} className="lg:col-span-2" />
      </div>
    </>
  );
}
