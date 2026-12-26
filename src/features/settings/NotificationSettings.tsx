import { Card, CardHeader } from '@/components/ui/Card';
import { Select } from '@/components/ui/Field';
import { ToggleRow } from '@/components/ui/Toggle';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';
import type { NotificationPreferences } from '@/types';

type ToggleKey = Exclude<keyof NotificationPreferences, 'leadDays'>;

const TOGGLES: ToggleKey[] = ['upcoming', 'renewals', 'trials', 'budget', 'priceChanges'];
const LEAD_DAYS = [1, 3, 5, 7, 14];

export function NotificationSettings() {
  const { state, dispatch } = useApp();
  const { t, tn } = useI18n();
  const prefs = state.settings.notifications;
  const update = (patch: Partial<NotificationPreferences>) =>
    dispatch({ type: 'settings/updated', patch: { notifications: { ...prefs, ...patch } } });

  return (
    <Card>
      <CardHeader title={t('settings.notifications')} description={t('settings.notificationsBody')} className="mb-2" />
      <div className="divide-y divide-line">
        {TOGGLES.map((key) => (
          <div key={key}>
            <ToggleRow
              label={t(`prefs.${key}`)}
              description={t(`prefs.${key}Body`)}
              checked={prefs[key]}
              onChange={(checked) => update({ [key]: checked })}
            />
            {key === 'upcoming' && prefs.upcoming && (
              <label className="flex flex-wrap items-center justify-between gap-3 pb-4 text-sm">
                <span className="text-muted">{t('prefs.leadDays')}</span>
                <Select
                  value={prefs.leadDays}
                  onChange={(e) => update({ leadDays: Number(e.target.value) })}
                  className="w-44"
                >
                  {LEAD_DAYS.map((days) => (
                    <option key={days} value={days}>
                      {tn('prefs.daysBefore', days)}
                    </option>
                  ))}
                </Select>
              </label>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
