import { Plus, type LucideIcon } from 'lucide-react';
import { useSubscriptionActions } from '@/features/subscriptions/SubscriptionModals';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { useToast } from './Toast';

interface WorkspaceEmptyProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Shown on every page until the first subscription is added. */
export function WorkspaceEmpty({ icon, title, description }: WorkspaceEmptyProps) {
  const { dispatch } = useApp();
  const { t } = useI18n();
  const { add } = useSubscriptionActions();
  const toast = useToast();

  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      className="rounded-2xl border border-dashed border-line-strong"
      actions={
        <>
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={add}>
            {t('empty.addFirst')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              dispatch({ type: 'data/demoLoaded' });
              toast(t('toast.demoLoaded'));
            }}
          >
            {t('empty.loadSample')}
          </Button>
        </>
      }
    />
  );
}
