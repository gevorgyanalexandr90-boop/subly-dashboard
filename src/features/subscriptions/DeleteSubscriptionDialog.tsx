import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Overlay';
import { useLastValue } from '@/hooks/useLastValue';
import { useI18n } from '@/i18n';
import type { Subscription } from '@/types';

interface DeleteSubscriptionDialogProps {
  subscription: Subscription | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteSubscriptionDialog({ subscription, onConfirm, onClose }: DeleteSubscriptionDialogProps) {
  const { t } = useI18n();
  const shown = useLastValue(subscription);
  return (
    <Dialog
      open={subscription !== null}
      onClose={onClose}
      size="sm"
      title={t('delete.title', { name: shown?.name ?? '' })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} data-autofocus>
            {t('delete.keep')}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {t('delete.confirm')}
          </Button>
        </>
      }
    >
      {shown && (
        <div className="flex gap-4">
          <ServiceLogo service={shown} size="md" />
          <div className="space-y-2 text-sm text-muted">
            <p>{t('delete.body')}</p>
            <p>{t('delete.hint')}</p>
          </div>
        </div>
      )}
    </Dialog>
  );
}
