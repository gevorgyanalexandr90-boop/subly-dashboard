import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Overlay';
import { useToast } from '@/components/ui/Toast';
import { useI18n } from '@/i18n';
import { nextPaymentDate } from '@/lib/billing';
import { fromISO, toISO } from '@/lib/dates';
import { downloadFile, toCsv } from '@/lib/download';
import { useApp } from '@/store/AppStore';
import type { UserProfile } from '@/types';

export function AccountSettings({ user }: { user: UserProfile }) {
  const { state, dispatch, today } = useApp();
  const { t, tn, date } = useI18n();
  const toast = useToast();
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null);

  const exportCsv = async () => {
    const rows = state.subscriptions.map((s) => {
      const next = nextPaymentDate(s, today);
      return [
        s.name,
        s.category,
        s.price,
        s.currency,
        s.cycle,
        next ? toISO(next) : '',
        s.status,
        s.startedOn,
        s.paymentMethod,
        s.notes,
      ];
    });
    const header = [
      'name',
      'category',
      'price',
      'currency',
      'billing_cycle',
      'next_payment',
      'status',
      'started_on',
      'payment_method',
      'notes',
    ];
    try {
      await downloadFile(`subly-${toISO(today)}.csv`, toCsv([header, ...rows]), 'text/csv');
      toast(t('toast.exported'));
    } catch {
      toast(t('toast.exportFailed'), { tone: 'info' });
    }
  };

  const runConfirmed = () => {
    dispatch({ type: confirm === 'reset' ? 'data/demoLoaded' : 'data/cleared' });
    toast(t(confirm === 'reset' ? 'toast.demoLoaded' : 'toast.cleared'));
    setConfirm(null);
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      <Card>
        <CardHeader title={t('settings.account')} />
        <dl className="divide-y divide-line text-sm">
          <Row label={t('settings.plan')}>
            <span className="flex items-center gap-3">
              <Badge tone="primary">{user.plan}</Badge>
              <ButtonLink to="/#pricing" variant="ghost" size="sm" className="-my-2 -mr-3 text-primary-ink">
                {t('settings.comparePlans')}
              </ButtonLink>
            </span>
          </Row>
          <Row label={t('settings.memberSince')}>{date(fromISO(user.memberSince), 'medium')}</Row>
          <Row label={t('settings.tracked')}>{tn('subscriptions.count', state.subscriptions.length)}</Row>
        </dl>
      </Card>

      <Card>
        <CardHeader title={t('settings.data')} description={t('settings.dataBody')} />
        <div className="divide-y divide-line">
          <Action title={t('settings.export')} description={t('settings.exportBody')}>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="size-4" aria-hidden />}
              onClick={exportCsv}
              disabled={state.subscriptions.length === 0}
            >
              {t('settings.exportButton')}
            </Button>
          </Action>
          <Action title={t('settings.sample')} description={t('settings.sampleBody')}>
            <Button
              variant="secondary"
              size="sm"
              icon={<RotateCcw className="size-4" aria-hidden />}
              onClick={() => setConfirm('reset')}
            >
              {t('settings.sampleButton')}
            </Button>
          </Action>
          <Action title={t('settings.clear')} description={t('settings.clearBody')}>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="size-4" aria-hidden />}
              onClick={() => setConfirm('clear')}
              disabled={state.subscriptions.length === 0}
            >
              {t('settings.clearButton')}
            </Button>
          </Action>
        </div>
      </Card>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        size="sm"
        title={t(confirm === 'reset' ? 'settings.sampleConfirm' : 'settings.clearConfirm')}
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setConfirm(null)}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" onClick={runConfirmed}>
              {t(confirm === 'reset' ? 'settings.sampleButton' : 'settings.clearButton')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{t('settings.replaceWarning')}</p>
      </Dialog>
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-12 items-center justify-between gap-4 py-2">
    <dt className="text-muted">{label}</dt>
    <dd className="text-right font-medium">{children}</dd>
  </div>
);

const Action = ({ title, description, children }: { title: string; description: string; children: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
    <div className="min-w-0 flex-1 basis-56">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-0.5 text-sm text-muted">{description}</p>
    </div>
    {children}
  </div>
);
