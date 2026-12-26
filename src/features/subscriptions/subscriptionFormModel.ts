import type { Service } from '@/data/services';
import { nextPaymentDate } from '@/lib/billing';
import { addMonths, toISO } from '@/lib/dates';
import { hasErrors, isDomain, toDomain, type FieldErrors } from '@/lib/validation';
import type { CurrencyCode, Subscription, SubscriptionDraft } from '@/types';

/** The form as typed: price stays a string until it is saved. */
export type FormValues = Omit<SubscriptionDraft, 'price' | 'notes' | 'website'> & {
  price: string;
  notes: string;
  website: string;
};

export function emptyValues(today: Date, currency: CurrencyCode, name = ''): FormValues {
  return {
    name,
    website: '',
    category: 'other',
    price: '',
    currency,
    cycle: 'monthly',
    billingDate: toISO(addMonths(today, 1)),
    startedOn: toISO(today),
    status: 'active',
    paymentMethod: '',
    notes: '',
  };
}

export function valuesFromService(service: Service, today: Date): FormValues {
  const months = { weekly: 0, monthly: 1, quarterly: 3, yearly: 12 }[service.cycle];
  return {
    ...emptyValues(today, 'USD', service.name),
    serviceId: service.id,
    website: service.website,
    category: service.category,
    price: service.price.toFixed(2),
    cycle: service.cycle,
    billingDate: toISO(addMonths(today, months)),
  };
}

export function valuesFromSubscription(s: Subscription, today: Date): FormValues {
  const next = nextPaymentDate(s, today);
  return {
    name: s.name,
    serviceId: s.serviceId,
    website: s.website ?? '',
    category: s.category,
    price: String(s.price),
    currency: s.currency,
    cycle: s.cycle,
    billingDate: next ? toISO(next) : s.billingDate,
    startedOn: s.startedOn,
    status: s.status,
    paymentMethod: s.paymentMethod,
    notes: s.notes ?? '',
  };
}

/** Accepts both 12.99 and 12,99. */
const parsePrice = (value: string) => Number(value.trim().replace(',', '.'));

export function validate(values: FormValues): FieldErrors<FormValues> {
  const errors: FieldErrors<FormValues> = {};
  const price = parsePrice(values.price);

  if (!values.name.trim()) errors.name = 'error.nameRequired';
  else if (values.name.trim().length > 60) errors.name = 'error.nameLong';

  if (!values.price.trim()) errors.price = 'error.priceRequired';
  else if (!Number.isFinite(price) || price <= 0) errors.price = 'error.priceInvalid';
  else if (price > 1_000_000) errors.price = 'error.priceHigh';

  if (!values.billingDate) errors.billingDate = 'error.dateRequired';
  if (!values.startedOn) errors.startedOn = 'error.dateRequired';
  else if (values.billingDate && values.startedOn > values.billingDate) errors.startedOn = 'error.startAfterBilling';

  if (values.website.trim() && !isDomain(toDomain(values.website))) errors.website = 'error.website';
  return errors;
}

/** Returns the cleaned draft, or null while the form has errors. */
export function toSubscriptionDraft(values: FormValues): SubscriptionDraft | null {
  if (hasErrors(validate(values))) return null;
  return {
    ...values,
    name: values.name.trim(),
    price: Math.round(parsePrice(values.price) * 100) / 100,
    website: values.website.trim() ? toDomain(values.website) : undefined,
    paymentMethod: values.paymentMethod.trim(),
    notes: values.notes.trim() || undefined,
  };
}
