import { Check, PencilLine, Search } from 'lucide-react';
import { useState } from 'react';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Input } from '@/components/ui/Field';
import { SERVICES, type Service } from '@/data/services';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';

interface ServicePickerProps {
  onPick: (service: Service) => void;
  onCustom: (name: string) => void;
}

export function ServicePicker({ onPick, onCustom }: ServicePickerProps) {
  const { t } = useI18n();
  const { subscriptions } = useApp().state;
  const [query, setQuery] = useState('');

  const term = query.trim().toLowerCase();
  const matches = SERVICES.filter((service) => service.name.toLowerCase().includes(term));
  const tracked = new Set(subscriptions.map((s) => s.serviceId));

  return (
    <div>
      <Input
        data-autofocus
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('form.searchServices')}
        aria-label={t('form.searchServices')}
        leading={<Search className="size-4" aria-hidden />}
      />
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {matches.map((service) => (
          <li key={service.id}>
            <button
              type="button"
              onClick={() => onPick(service)}
              className="flex w-full items-center gap-3 rounded-xl border border-line p-2.5 text-left transition-colors hover:border-primary/60 hover:bg-hover"
            >
              <ServiceLogo service={{ ...service, serviceId: service.id }} />
              <span className="min-w-0 flex-1 text-sm leading-tight font-medium">{service.name}</span>
              {tracked.has(service.id) && (
                <span className="text-success-ink" title={t('form.alreadyAdded')}>
                  <Check className="size-4" aria-label={t('form.alreadyAdded')} />
                </span>
              )}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => onCustom(query.trim())}
            className="flex h-full w-full items-center gap-3 rounded-xl border border-dashed border-line-strong p-2.5 text-left transition-colors hover:border-primary/60 hover:bg-hover"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-primary-soft text-primary-ink">
              <PencilLine className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-sm leading-tight font-medium break-words">
              {term ? t('form.addNamed', { name: query.trim() }) : t('form.custom')}
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}
