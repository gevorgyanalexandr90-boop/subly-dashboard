import { CircleSlash, EllipsisVertical, Eye, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import { Menu, type MenuItem } from '@/components/ui/Menu';
import { useI18n } from '@/i18n';
import { isBilling } from '@/lib/billing';
import type { Subscription } from '@/types';
import { useSubscriptionActions } from './SubscriptionModals';

export function SubscriptionMenu({ subscription }: { subscription: Subscription }) {
  const { t } = useI18n();
  const actions = useSubscriptionActions();

  const items: MenuItem[] = [
    { label: t('action.details'), icon: <Eye />, onSelect: () => actions.openDetails(subscription) },
    { label: t('common.edit'), icon: <Pencil />, onSelect: () => actions.edit(subscription) },
  ];
  if (isBilling(subscription)) {
    items.push({
      label: t('action.pause'),
      icon: <Pause />,
      onSelect: () => actions.setStatus(subscription, 'paused'),
    });
  } else {
    items.push({
      label: t('action.resume'),
      icon: <Play />,
      onSelect: () => actions.setStatus(subscription, 'active'),
    });
  }
  if (subscription.status !== 'cancelled') {
    items.push({
      label: t('action.markCancelled'),
      icon: <CircleSlash />,
      onSelect: () => actions.setStatus(subscription, 'cancelled'),
    });
  }
  items.push({
    label: t('common.delete'),
    icon: <Trash2 />,
    danger: true,
    separated: true,
    onSelect: () => actions.confirmDelete(subscription),
  });

  return (
    <Menu
      items={items}
      trigger={(props) => (
        <IconButton label={t('action.menu', { name: subscription.name })} className="size-9" {...props}>
          <EllipsisVertical className="size-[1.125rem]" aria-hidden />
        </IconButton>
      )}
    />
  );
}
