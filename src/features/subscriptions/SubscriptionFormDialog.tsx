import { ArrowLeft } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Dialog } from '@/components/ui/Overlay';
import { CATEGORY_IDS } from '@/data/categories';
import { CURRENCY_CODES } from '@/data/currencies';
import { useI18n } from '@/i18n';
import { hasErrors } from '@/lib/validation';
import { useApp } from '@/store/AppStore';
import type {
  BillingCycle,
  CategoryId,
  CurrencyCode,
  Subscription,
  SubscriptionDraft,
  SubscriptionStatus,
} from '@/types';
import { ServicePicker } from './ServicePicker';
import {
  emptyValues,
  toSubscriptionDraft,
  validate,
  valuesFromService,
  valuesFromSubscription,
  type FormValues,
} from './subscriptionFormModel';

const CYCLES: BillingCycle[] = ['weekly', 'monthly', 'quarterly', 'yearly'];
const STATUSES: SubscriptionStatus[] = ['active', 'trial', 'paused', 'cancelled'];

/** Stands in for the request a real backend would need. */
const SAVE_DELAY_MS = 450;

interface SubscriptionFormDialogProps {
  open: boolean;
  /** Present when editing. */
  subscription?: Subscription;
  onSave: (draft: SubscriptionDraft) => void;
  onClose: () => void;
}

export function SubscriptionFormDialog({ open, subscription, onSave, onClose }: SubscriptionFormDialogProps) {
  const { t } = useI18n();
  const { today, state } = useApp();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<FormValues | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // Start fresh each time the dialog opens.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(subscription ? valuesFromSubscription(subscription, today) : null);
      setSubmitted(false);
      setSaving(false);
    }
  }

  const errors = values && submitted ? validate(values) : {};
  const error = (field: keyof FormValues) => {
    const key = errors[field];
    return key && t(key);
  };
  const set = <K extends keyof FormValues>(field: K, value: FormValues[K]) =>
    setValues((current) => current && { ...current, [field]: value });

  const isDuplicate =
    !subscription &&
    values !== null &&
    state.subscriptions.some((s) => s.name.toLowerCase() === values.name.trim().toLowerCase());

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!values) return;
    setSubmitted(true);
    if (hasErrors(validate(values))) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const draft = toSubscriptionDraft(values);
    if (!draft) return;
    setSaving(true);
    window.setTimeout(() => onSave(draft), SAVE_DELAY_MS);
  };

  const picking = values === null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={subscription ? t('form.editTitle', { name: subscription.name }) : t('form.addTitle')}
      description={picking ? t('form.pickHint') : undefined}
      footer={
        picking ? undefined : (
          <>
            {!subscription && (
              <Button
                variant="ghost"
                className="mr-auto"
                icon={<ArrowLeft className="size-4" />}
                onClick={() => setValues(null)}
              >
                {t('common.back')}
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form={formId} loading={saving}>
              {subscription ? t('common.saveChanges') : t('form.addTitle')}
            </Button>
          </>
        )
      }
    >
      {picking ? (
        <ServicePicker
          onPick={(service) => setValues(valuesFromService(service, today))}
          onCustom={(name) => setValues(emptyValues(today, state.settings.currency, name))}
        />
      ) : (
        <form ref={formRef} id={formId} onSubmit={submit} noValidate className="grid gap-x-4 gap-y-5 sm:grid-cols-6">
          <div className="flex items-end gap-3 sm:col-span-6">
            <ServiceLogo
              key={`${values.serviceId}-${values.website}`}
              service={{ ...values, website: values.website || undefined }}
              size="lg"
              className="mb-0.5"
            />
            <Field
              label={t('form.name')}
              error={error('name')}
              hint={isDuplicate ? t('form.duplicate') : undefined}
              className="flex-1"
            >
              {(control) => (
                <Input
                  {...control}
                  data-autofocus
                  value={values.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder={t('form.namePlaceholder')}
                />
              )}
            </Field>
          </div>

          <Field
            label={t('form.price')}
            error={error('price')}
            hint={!subscription && values.serviceId ? t('form.priceHint') : undefined}
            className="sm:col-span-2"
          >
            {(control) => (
              <Input
                {...control}
                inputMode="decimal"
                value={values.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="0.00"
                className="tnum"
              />
            )}
          </Field>
          <Field label={t('form.currency')} className="sm:col-span-2">
            {(control) => (
              <Select
                {...control}
                value={values.currency}
                onChange={(e) => set('currency', e.target.value as CurrencyCode)}
              >
                {CURRENCY_CODES.map((code) => (
                  <option key={code}>{code}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('form.cycle')} className="sm:col-span-2">
            {(control) => (
              <Select {...control} value={values.cycle} onChange={(e) => set('cycle', e.target.value as BillingCycle)}>
                {CYCLES.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {t(`cycle.${cycle}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label={t('form.nextPayment')} error={error('billingDate')} className="sm:col-span-3">
            {(control) => (
              <Input
                {...control}
                type="date"
                value={values.billingDate}
                onChange={(e) => set('billingDate', e.target.value)}
              />
            )}
          </Field>
          <Field label={t('form.startedOn')} error={error('startedOn')} className="sm:col-span-3">
            {(control) => (
              <Input
                {...control}
                type="date"
                value={values.startedOn}
                onChange={(e) => set('startedOn', e.target.value)}
              />
            )}
          </Field>

          <Field label={t('form.category')} className="sm:col-span-3">
            {(control) => (
              <Select
                {...control}
                value={values.category}
                onChange={(e) => set('category', e.target.value as CategoryId)}
              >
                {CATEGORY_IDS.map((id) => (
                  <option key={id} value={id}>
                    {t(`category.${id}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('form.status')} className="sm:col-span-3">
            {(control) => (
              <Select
                {...control}
                value={values.status}
                onChange={(e) => set('status', e.target.value as SubscriptionStatus)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t(`status.${status}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label={t('form.paymentMethod')} className="sm:col-span-3">
            {(control) => (
              <Input
                {...control}
                value={values.paymentMethod}
                onChange={(e) => set('paymentMethod', e.target.value)}
                placeholder={t('form.paymentPlaceholder')}
              />
            )}
          </Field>
          <Field label={t('form.website')} error={error('website')} className="sm:col-span-3">
            {(control) => (
              <Input
                {...control}
                inputMode="url"
                value={values.website}
                onChange={(e) => set('website', e.target.value)}
                placeholder="example.com"
              />
            )}
          </Field>

          <Field label={t('form.notes')} className="sm:col-span-6">
            {(control) => (
              <Textarea
                {...control}
                value={values.notes}
                onChange={(e) => set('notes', e.target.value)}
                placeholder={t('form.notesPlaceholder')}
                rows={2}
              />
            )}
          </Field>
        </form>
      )}
    </Dialog>
  );
}
