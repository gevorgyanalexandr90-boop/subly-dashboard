import { ChartPie } from 'lucide-react';
import { useMemo } from 'react';
import { CategoryDonut } from '@/components/charts/CategoryDonut';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/i18n';
import { categoryShares } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';

export function DistributionCard({ className }: { className?: string }) {
  const { state, convert } = useApp();
  const { t } = useI18n();
  const data = useMemo(() => categoryShares(state.subscriptions, convert), [state.subscriptions, convert]);

  return (
    <Card className={className}>
      <CardHeader title={t('distribution.title')} description={t('distribution.description')} />
      {data.length > 0 ? (
        <CategoryDonut data={data} centerLabel={t('distribution.perMonth')} />
      ) : (
        <EmptyState compact icon={ChartPie} title={t('distribution.empty')} description={t('distribution.emptyBody')} />
      )}
    </Card>
  );
}
