import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { budgetTone, Meter } from '@/components/ui/Meter';
import { useToast } from '@/components/ui/Toast';
import { CATEGORY_IDS, categoryById } from '@/data/categories';
import { useI18n } from '@/i18n';
import type { MonthTotal } from '@/lib/analytics';
import { useApp } from '@/store/AppStore';
import type { Budget, CategoryId } from '@/types';

/** Optional limits per category, edited in place. */
export function CategoryLimits({ month, className }: { month: MonthTotal; className?: string }) {
  const { state, dispatch, money } = useApp();
  const { t } = useI18n();
  const toast = useToast();
  const { categoryLimits, warnAt } = state.budget;
  const [draft, setDraft] = useState<Partial<Record<CategoryId, string>> | null>(null);

  const used = new Set(state.subscriptions.map((s) => s.category));
  const categories = CATEGORY_IDS.filter((id) => used.has(id) || categoryLimits[id] !== undefined);

  const save = () => {
    const limits: Budget['categoryLimits'] = {};
    for (const id of categories) {
      const value = Number((draft?.[id] ?? '').replace(',', '.'));
      if (Number.isFinite(value) && value > 0) limits[id] = value;
    }
    dispatch({ type: 'budget/updated', patch: { categoryLimits: limits } });
    setDraft(null);
    toast(t('toast.limitsSaved'));
  };

  return (
    <Card className={className}>
      <CardHeader
        title={t('budget.categories')}
        description={t('budget.categoriesBody')}
        actions={
          draft ? (
            <>
              <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
                {t('common.cancel')}
              </Button>
              <Button size="sm" onClick={save}>
                {t('budget.saveLimits')}
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setDraft(Object.fromEntries(categories.map((id) => [id, String(categoryLimits[id] ?? '')])))
              }
            >
              {t('budget.editLimits')}
            </Button>
          )
        }
      />
      <ul className="grid gap-x-12 gap-y-1 lg:grid-cols-2">
        {categories.map((id) => {
          const { icon: Icon, color } = categoryById(id);
          const spent = month.byCategory[id];
          const limit = categoryLimits[id];
          const share = limit ? spent / limit : 0;
          return (
            <li key={id} className="flex min-h-15 items-center gap-3.5">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-[10px]"
                style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}
              >
                <Icon className="size-4.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{t(`category.${id}`)}</span>
                  <span className="text-muted tnum">
                    <span className="font-medium text-ink">{money(spent)}</span>
                    {limit && !draft
                      ? ` / ${money(limit, { whole: Number.isInteger(limit) })}`
                      : !draft && `, ${t('budget.noLimit')}`}
                  </span>
                </p>
                <Meter
                  value={share}
                  tone={budgetTone(share, warnAt)}
                  label={t(`category.${id}`)}
                  className="mt-2 h-1.5"
                />
              </div>
              {draft && (
                <Input
                  inputMode="decimal"
                  aria-label={t('budget.limitFor', { name: t(`category.${id}`) })}
                  placeholder={t('budget.noLimit')}
                  value={draft[id] ?? ''}
                  onChange={(e) => setDraft({ ...draft, [id]: e.target.value })}
                  className="w-24 text-right tnum"
                />
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
