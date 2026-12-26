import { useState } from 'react';
import { categoryColor } from '@/data/categories';
import { cn } from '@/lib/cn';
import type { CategoryId } from '@/types';
import { SERVICE_LOGOS, remoteLogoUrl } from './serviceLogos';

interface ServiceLogoProps {
  service: { name: string; serviceId?: string; website?: string; category: CategoryId };
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  xs: 'size-6 rounded-[7px] text-[0.6875rem]',
  sm: 'size-9 rounded-[10px] text-sm',
  md: 'size-11 rounded-xl text-base',
  lg: 'size-14 rounded-2xl text-xl',
};

/** Catalog logo first, then the website's own icon, then the first letter of the name. */
export function ServiceLogo({ service, size = 'sm', className }: ServiceLogoProps) {
  const local = service.serviceId ? SERVICE_LOGOS[service.serviceId] : undefined;
  const source = local ?? (service.website ? remoteLogoUrl(service.website) : undefined);
  const [failedSource, setFailedSource] = useState<string>();

  if (!source || failedSource === source) {
    return (
      <span
        aria-hidden
        className={cn('grid shrink-0 place-items-center font-semibold text-white', SIZES[size], className)}
        style={{ background: categoryColor(service.category) }}
      >
        {service.name.trim().charAt(0).toUpperCase() || '?'}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-[0_0_0_1px_rgb(15_23_42/0.09),0_2px_6px_-2px_rgb(15_23_42/0.25)]',
        SIZES[size],
        className,
      )}
    >
      <img
        src={source}
        alt=""
        draggable={false}
        className="size-[64%] object-contain"
        onError={() => setFailedSource(source)}
      />
    </span>
  );
}
