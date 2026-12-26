import { ChartNoAxesColumn, Shapes } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Toggle';
import { WorkspaceEmpty } from '@/components/ui/WorkspaceEmpty';
import { CATEGORY_IDS } from '@/data/categories';
import { AnnualSpendingChart } from '@/features/analytics/AnnualSpendingChart';
import { CategorySpendingChart } from '@/features/analytics/CategorySpendingChart';
import { CostTrendChart } from '@/features/analytics/CostTrendChart';
import { InsightStrip } from '@/features/analytics/InsightStrip';
import { MonthlySpendingChart } from '@/features/analytics/MonthlySpendingChart';
import { PriceComparisonChart } from '@/features/analytics/PriceComparisonChart';
import { useI18n } from '@/i18n';
import { monthlyTotals } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { CategoryId } from '@/types';

type Range = '6' | '12' | '24';
const RANGES: Range[] = ['6', '12', '24'];

export function AnalyticsPage() {
  const { state, today, convert } = useApp();
  const { t } = useI18n();
  const [range, setRange] = useState<Range>('12');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');

  const subscriptions = useMemo(
    () => (category === 'all' ? state.subscriptions : state.subscriptions.filter((s) => s.category === category)),
    [state.subscriptions, category],
  );
  const months = useMemo(
    () => monthlyTotals(subscriptions, today, Number(range), today, convert),
    [subscriptions, today, range, convert],
  );

  if (state.subscriptions.length === 0) {
    return (
      <>
        <PageHeader title={t('nav.analytics')} />
        <WorkspaceEmpty icon={ChartNoAxesColumn} title={t('empty.analytics')} description={t('empty.analyticsBody')} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('nav.analytics')}
        description={t('analytics.description')}
        actions={
          <>
            <Select
              aria-label={t('form.category')}
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId | 'all')}
              className="w-44"
            >
              <option value="all">{t('subscriptions.allCategories')}</option>
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`category.${id}`)}
                </option>
              ))}
            </Select>
            <Segmented
              label={t('chart.range')}
              value={range}
              onChange={setRange}
              options={RANGES.map((value) => ({ value, label: t('chart.months', { count: value }) }))}
            />
          </>
        }
      />
      {subscriptions.length === 0 ? (
        <EmptyState
          icon={Shapes}
          title={t('analytics.noCategory')}
          description={t('analytics.noCategoryBody')}
          className="rounded-2xl border border-dashed border-line-strong"
        />
      ) : (
        <div className="space-y-5 lg:space-y-6">
          <InsightStrip subscriptions={subscriptions} months={months} />
          <div className="grid gap-5 lg:grid-cols-[1.75fr_1fr] lg:gap-6">
            <MonthlySpendingChart months={months} />
            <AnnualSpendingChart subscriptions={subscriptions} />
          </div>
          <CostTrendChart subscriptions={subscriptions} months={Number(range)} />
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            <PriceComparisonChart subscriptions={subscriptions} />
            <CategorySpendingChart months={months} />
          </div>
        </div>
      )}
    </>
  );
}
