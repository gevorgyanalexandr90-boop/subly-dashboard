import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <main className="grid min-h-dvh place-items-center">
      <EmptyState
        icon={Compass}
        title={t('notFound.title')}
        description={t('notFound.body')}
        actions={
          <>
            <ButtonLink to="/app/dashboard">{t('notFound.dashboard')}</ButtonLink>
            <ButtonLink to="/" variant="secondary">
              {t('nav.home')}
            </ButtonLink>
          </>
        }
      />
    </main>
  );
}
