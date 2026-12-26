import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useI18n } from '@/i18n';
import { applyEdits, createSubscription, withStatus } from '@/lib/subscriptions';
import { useApp } from '@/store/AppStore';
import type { Subscription, SubscriptionDraft, SubscriptionStatus } from '@/types';
import { DeleteSubscriptionDialog } from './DeleteSubscriptionDialog';
import { SubscriptionDetails } from './SubscriptionDetails';
import { SubscriptionFormDialog } from './SubscriptionFormDialog';

interface SubscriptionActions {
  add: () => void;
  edit: (subscription: Subscription) => void;
  openDetails: (subscription: Subscription) => void;
  confirmDelete: (subscription: Subscription) => void;
  setStatus: (subscription: Subscription, status: SubscriptionStatus) => void;
}

const noop = () => {};

/** Falls back to no-ops, so subscription views can render as a static preview. */
const SubscriptionActionsContext = createContext<SubscriptionActions>({
  add: noop,
  edit: noop,
  openDetails: noop,
  confirmDelete: noop,
  setStatus: noop,
});

export const useSubscriptionActions = () => use(SubscriptionActionsContext);

type FormTarget = { mode: 'add' } | { mode: 'edit'; subscription: Subscription };

/** Owns the add, edit, details and delete dialogs, so any page can open them. */
export function SubscriptionModals({ children }: { children: ReactNode }) {
  const { state, dispatch, today } = useApp();
  const { t } = useI18n();
  const toast = useToast();
  const [form, setForm] = useState<FormTarget | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Subscription | null>(null);

  const details = state.subscriptions.find((s) => s.id === detailsId) ?? null;

  const setStatus = useCallback(
    (subscription: Subscription, status: SubscriptionStatus) => {
      dispatch({ type: 'subscription/updated', subscription: withStatus(subscription, status, today) });
      toast(t(`toast.${status}`, { name: subscription.name }), {
        action: { label: t('common.undo'), onClick: () => dispatch({ type: 'subscription/updated', subscription }) },
      });
    },
    [dispatch, t, toast, today],
  );

  const actions = useMemo<SubscriptionActions>(
    () => ({
      add: () => setForm({ mode: 'add' }),
      edit: (subscription) => setForm({ mode: 'edit', subscription }),
      openDetails: (subscription) => setDetailsId(subscription.id),
      confirmDelete: setDeleting,
      setStatus,
    }),
    [setStatus],
  );

  const save = (draft: SubscriptionDraft) => {
    if (form?.mode === 'edit') {
      dispatch({ type: 'subscription/updated', subscription: applyEdits(form.subscription, draft, today) });
      toast(t('toast.saved', { name: draft.name }));
    } else {
      dispatch({ type: 'subscription/added', subscription: createSubscription(draft, today) });
      toast(t('toast.added', { name: draft.name }));
    }
    setForm(null);
  };

  const remove = () => {
    if (!deleting) return;
    const subscription = deleting;
    const index = state.subscriptions.findIndex((s) => s.id === subscription.id);
    dispatch({ type: 'subscription/removed', id: subscription.id });
    setDeleting(null);
    setDetailsId(null);
    toast(t('toast.deleted', { name: subscription.name }), {
      action: {
        label: t('common.undo'),
        onClick: () => dispatch({ type: 'subscription/restored', subscription, index }),
      },
    });
  };

  return (
    <SubscriptionActionsContext value={actions}>
      {children}
      <SubscriptionDetails subscription={details} onClose={() => setDetailsId(null)} />
      <SubscriptionFormDialog
        open={form !== null}
        subscription={form?.mode === 'edit' ? form.subscription : undefined}
        onSave={save}
        onClose={() => setForm(null)}
      />
      <DeleteSubscriptionDialog subscription={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />
    </SubscriptionActionsContext>
  );
}
