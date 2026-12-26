import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Field, Input, Select } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { useI18n, type TranslationKey } from '@/i18n';
import { roundNicely } from '@/lib/money';
import { useApp } from '@/store/AppStore';

const ALERT_LEVELS = [50, 70, 80, 90];

interface BudgetFormProps {
  /** Used to suggest a starting budget. */
  monthlyCost: number;
  className?: string;
}

export function BudgetForm({ monthlyCost, className }: BudgetFormProps) {
  const { state, dispatch, money } = useApp();
  const { t, percent } = useI18n();
  const toast = useToast();
  const { currency } = state.settings;
  const { monthly, warnAt } = state.budget;

  const [amount, setAmount] = useState(monthly > 0 ? String(monthly) : '');
  const [level, setLevel] = useState(warnAt);
  const [error, setError] = useState<TranslationKey>();

  // Follow changes made elsewhere, such as switching currency.
  const [savedMonthly, setSavedMonthly] = useState(monthly);
  if (monthly !== savedMonthly) {
    setSavedMonthly(monthly);
    setAmount(monthly > 0 ? String(monthly) : '');
  }

  const suggestion = monthlyCost > 0 ? roundNicely(monthlyCost * 1.1) : 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(amount.trim().replace(',', '.'));
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) {
      setError('error.budget');
      return;
    }
    setError(undefined);
    dispatch({ type: 'budget/updated', patch: { monthly: Math.round(value * 100) / 100, warnAt: level } });
    toast(t('toast.budgetSaved'));
  };

  return (
    <Card className={className}>
      <CardHeader title={t('budget.setTitle')} />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field
          label={t('budget.monthlyBudget')}
          error={error && t(error)}
          hint={
            suggestion > 0 && Number(amount) !== suggestion ? (
              <button
                type="button"
                className="rounded text-left text-primary-ink hover:underline"
                onClick={() => setAmount(String(suggestion))}
              >
                {t('budget.suggestion', { amount: money(suggestion, { whole: true }) })}
              </button>
            ) : undefined
          }
        >
          {(control) => (
            <div className="relative">
              <Input
                {...control}
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="pr-14 text-lg font-medium sm:h-11 sm:text-lg"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3.5 grid place-items-center text-sm text-muted">
                {currency}
              </span>
            </div>
          )}
        </Field>
        <Field label={t('budget.alertLevel')}>
          {(control) => (
            <Select {...control} value={level} onChange={(e) => setLevel(Number(e.target.value))}>
              {ALERT_LEVELS.map((value) => (
                <option key={value} value={value}>
                  {t('budget.alertOption', { percent: percent(value / 100) })}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Button type="submit" className="w-full">
          {t('budget.save')}
        </Button>
      </form>
    </Card>
  );
}
