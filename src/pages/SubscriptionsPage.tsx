import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, List, Search, SearchX, WalletCards } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Toggle';
import { WorkspaceEmpty } from '@/components/ui/WorkspaceEmpty';
import { CATEGORY_IDS } from '@/data/categories';
import { SubscriptionCard } from '@/features/subscriptions/SubscriptionCard';
import { SubscriptionList } from '@/features/subscriptions/SubscriptionList';
import { useSubscriptionFilters, type SubscriptionFilters } from '@/features/subscriptions/useSubscriptionFilters';
import { useI18n } from '@/i18n';
import { monthlyRunRate } from '@/lib/analytics';
import { preferences } from '@/lib/storage';
import { useApp } from '@/store/AppStore';
import type { SubscriptionStatus } from '@/types';

type View = 'grid' | 'list';

const STATUSES: SubscriptionStatus[] = ['active', 'trial', 'paused', 'cancelled'];

export function SubscriptionsPage() {
  const { state, convert, money } = useApp();
  const { t, tn } = useI18n();
  const { filters, results, setFilter, isFiltered, clear } = useSubscriptionFilters();
  const [view, setView] = useState<View>(() => (preferences.get('view') === 'list' ? 'list' : 'grid'));

  const changeView = (next: View) => {
    preferences.set('view', next);
    setView(next);
  };

  return (
    <>
      <PageHeader title={t('nav.subscriptions')} description={t('subscriptions.description')} />

      {state.subscriptions.length === 0 ? (
        <WorkspaceEmpty
          icon={WalletCards}
          title={t('empty.subscriptions')}
          description={t('empty.subscriptionsBody')}
        />
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-2.5 md:flex md:flex-wrap">
            <div className="col-span-2 md:min-w-56 md:flex-1">
              <Input
                type="search"
                value={filters.query}
                onChange={(event) => setFilter('query', event.target.value)}
                placeholder={t('subscriptions.search')}
                aria-label={t('subscriptions.search')}
                leading={<Search className="size-4" aria-hidden />}
              />
            </div>
            <Select
              aria-label={t('form.category')}
              value={filters.category}
              onChange={(event) => setFilter('category', event.target.value as SubscriptionFilters['category'])}
              className="md:w-44"
            >
              <option value="all">{t('subscriptions.allCategories')}</option>
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`category.${id}`)}
                </option>
              ))}
            </Select>
            <Select
              aria-label={t('form.status')}
              value={filters.status}
              onChange={(event) => setFilter('status', event.target.value as SubscriptionFilters['status'])}
              className="md:w-38"
            >
              <option value="all">{t('subscriptions.allStatuses')}</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </Select>
            <Select
              aria-label={t('sort.label')}
              value={filters.sort}
              onChange={(event) => setFilter('sort', event.target.value as SubscriptionFilters['sort'])}
              className="md:w-52"
            >
              <option value="nextPayment">{t('sort.nextPayment')}</option>
              <option value="priceHigh">{t('sort.priceHigh')}</option>
              <option value="priceLow">{t('sort.priceLow')}</option>
              <option value="name">{t('sort.name')}</option>
            </Select>
            <Segmented
              iconOnly
              label={t('view.label')}
              value={view}
              onChange={changeView}
              className="justify-self-end max-md:h-11 max-md:w-full max-md:[&>label]:h-full"
              options={[
                { value: 'grid', label: t('view.grid'), icon: <LayoutGrid className="size-4" aria-hidden /> },
                { value: 'list', label: t('view.list'), icon: <List className="size-4" aria-hidden /> },
              ]}
            />
          </div>

          <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <p aria-live="polite">
              {tn('subscriptions.count', results.length)},{' '}
              {t('subscriptions.monthly', { amount: money(monthlyRunRate(results, convert)) })}
            </p>
            {isFiltered && (
              <Button size="sm" variant="ghost" onClick={clear} className="text-primary-ink">
                {t('subscriptions.clear')}
              </Button>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={t('subscriptions.noMatch')}
              description={t('subscriptions.noMatchBody')}
              className="rounded-2xl border border-dashed border-line-strong"
              actions={
                <Button variant="secondary" onClick={clear}>
                  {t('subscriptions.clear')}
                </Button>
              }
            />
          ) : view === 'grid' ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(17.5rem,1fr))] lg:gap-5">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((subscription) => (
                  <motion.li
                    key={subscription.id}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className="has-[[aria-expanded=true]]:z-10"
                  >
                    <SubscriptionCard subscription={subscription} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <SubscriptionList subscriptions={results} />
          )}
        </>
      )}
    </>
  );
}
