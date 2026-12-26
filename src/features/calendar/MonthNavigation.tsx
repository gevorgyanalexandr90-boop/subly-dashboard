import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { addMonths } from '@/lib/dates';

interface MonthNavigationProps {
  month: Date;
  onChange: (month: Date) => void;
}

export function MonthNavigation({ month, onChange }: MonthNavigationProps) {
  const { t } = useI18n();
  return (
    <div className="flex">
      <IconButton label={t('calendar.previous')} className="size-9" onClick={() => onChange(addMonths(month, -1))}>
        <ChevronLeft className="size-[1.125rem]" aria-hidden />
      </IconButton>
      <IconButton label={t('calendar.next')} className="size-9" onClick={() => onChange(addMonths(month, 1))}>
        <ChevronRight className="size-[1.125rem]" aria-hidden />
      </IconButton>
    </div>
  );
}
