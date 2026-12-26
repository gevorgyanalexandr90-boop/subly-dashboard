import { Check } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Toggle';
import { PLANS } from '@/data/marketing';
import { cn } from '@/lib/cn';
import { Section } from './Section';

type Billing = 'monthly' | 'yearly';

export function Pricing() {
  const [billing, setBilling] = useState<Billing>('yearly');
  return (
    <Section id="pricing" title="A subscription tracker you will not regret subscribing to">
      <Segmented
        label="Billing period"
        value={billing}
        onChange={setBilling}
        className="-mt-4 mb-8"
        options={[
          { value: 'monthly', label: 'Pay monthly' },
          { value: 'yearly', label: 'Pay yearly' },
        ]}
      />
      <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-6">
        {PLANS.map((plan) => {
          const perMonth = billing === 'yearly' ? plan.yearly / 12 : plan.monthly;
          const saving = plan.monthly * 12 - plan.yearly;
          return (
            <article
              key={plan.name}
              className={cn(
                'flex flex-col rounded-3xl border p-6 sm:p-8',
                plan.featured ? 'border-primary bg-surface shadow-pop lg:-my-4 lg:py-12' : 'border-line bg-sidebar',
              )}
            >
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1.5 text-muted">{plan.description}</p>
              <p className="mt-7 flex items-baseline gap-2">
                <span className="text-5xl font-semibold tracking-[-0.045em]">
                  ${Number.isInteger(perMonth) ? perMonth : perMonth.toFixed(2)}
                </span>
                <span className="text-muted">a month</span>
              </p>
              <p className="mt-2 min-h-6 text-sm text-muted">
                {plan.monthly === 0
                  ? 'Free for as long as you like'
                  : billing === 'yearly'
                    ? `$${plan.yearly} billed yearly, saves $${saving}`
                    : 'Billed every month, cancel anytime'}
              </p>
              <ButtonLink
                to="/register"
                size="lg"
                variant={plan.featured ? 'primary' : 'secondary'}
                className="mt-6 w-full"
              >
                {plan.action}
              </ButtonLink>
              <ul className="mt-7 space-y-3 border-t border-line pt-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-success-ink" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
