import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { PreviewStore } from '@/features/landing/PreviewStore';
import { useI18n } from '@/i18n';
import { BillingRing } from './BillingRing';

interface AuthLayoutProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  const { t } = useI18n();
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label={t('nav.home')} className="rounded-lg">
            <Logo />
          </Link>
          <Link to="/" className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            {t('auth.backHome')}
          </Link>
        </header>
        <main className="grid flex-1 place-items-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-[25rem]"
          >
            <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.035em]">{title}</h1>
            <p className="mt-2 text-muted">{description}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
        </main>
      </div>
      <aside className="hidden place-items-center border-l border-line bg-sidebar p-12 lg:grid">
        <PreviewStore>
          <div className="w-[min(30rem,38vw)]">
            <BillingRing />
          </div>
        </PreviewStore>
      </aside>
    </div>
  );
}
