import { CalendarClock, Hourglass, PiggyBank, RefreshCw, TrendingUp, type LucideIcon } from 'lucide-react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { cn } from '@/lib/cn';
import type { AppNotification, NotificationKind } from '@/lib/notifications';

const KINDS: Record<NotificationKind, { icon: LucideIcon; tone: string }> = {
  budget: { icon: PiggyBank, tone: 'bg-warning text-[#1b1203]' },
  trial: { icon: Hourglass, tone: 'bg-secondary text-[#04222a]' },
  upcoming: { icon: CalendarClock, tone: 'bg-primary-fill text-white' },
  renewal: { icon: RefreshCw, tone: 'bg-success text-[#03251a]' },
  price: { icon: TrendingUp, tone: 'bg-warning text-[#1b1203]' },
};

export function NotificationIcon({ item }: { item: AppNotification }) {
  const { icon: Icon, tone } = KINDS[item.kind];
  if (!item.subscription) {
    return (
      <span className={cn('grid size-9 shrink-0 place-items-center rounded-[10px]', tone)}>
        <Icon className="size-4.5" aria-hidden />
      </span>
    );
  }
  return (
    <span className="relative h-fit shrink-0">
      <ServiceLogo service={item.subscription} />
      <span
        className={cn(
          'absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full ring-2 ring-raised',
          tone,
        )}
      >
        <Icon className="size-3" strokeWidth={2.5} aria-hidden />
      </span>
    </span>
  );
}
