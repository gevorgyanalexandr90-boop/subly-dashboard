import { WalletCards } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { WorkspaceEmpty } from '@/components/ui/WorkspaceEmpty';
import { ComparisonCard } from '@/features/dashboard/ComparisonCard';
import { DistributionCard } from '@/features/dashboard/DistributionCard';
import { PaymentRunway } from '@/features/dashboard/PaymentRunway';
import { RecentTransactions } from '@/features/dashboard/RecentTransactions';
import { SpendingSummary } from '@/features/dashboard/SpendingSummary';
import { UpcomingCalendar } from '@/features/dashboard/UpcomingCalendar';
import { useI18n } from '@/i18n';
import { upcomingCharges } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';

export function DashboardPage() {
  const { state, today } = useApp();
  const { t, tn } = useI18n();
  const firstName = state.user?.name.split(' ')[0] ?? '';
  const dueThisWeek = upcomingCharges(state.subscriptions, today, 7).length;

  return (
    <>
      <PageHeader
        title={t('dashboard.greeting', { name: firstName })}
        description={dueThisWeek > 0 ? tn('dashboard.dueThisWeek', dueThisWeek) : t('dashboard.quietWeek')}
      />
      {state.subscriptions.length === 0 ? (
        <WorkspaceEmpty icon={WalletCards} title={t('empty.dashboard')} description={t('empty.dashboardBody')} />
      ) : (
        <div className="space-y-5 lg:space-y-6">
          <SpendingSummary />
          <Card>
            <PaymentRunway />
          </Card>
          <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr] lg:gap-6">
            <ComparisonCard />
            <DistributionCard />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr] lg:gap-6">
            <RecentTransactions />
            <UpcomingCalendar />
          </div>
        </div>
      )}
    </>
  );
}
