import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('skeleton', className)} />;

/** Matches the outline of the app pages, so content lands without a jump. */
export function PageSkeleton() {
  const { t } = useI18n();
  return (
    <div aria-busy="true" aria-label={t('common.loading')} className="space-y-6">
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="bg-surface p-6">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="mt-4 h-8 w-36" />
            <Skeleton className="mt-4 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-6">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-2xl border border-line bg-surface p-6">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-6 h-56 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
