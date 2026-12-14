import { useEffect, useState } from 'react';
import { publicApi } from '@/lib/api';
import { STATIC_DEMO } from '@/lib/site';

export type Service = {
  id: string;
  name?: string | null;
  nameAr?: string | null;
};

export const FALLBACK_SERVICES: Service[] = [
  { id: 'demo-ceramic-crowns', nameAr: 'تيجان خزفية' },
  { id: 'demo-zirconia-crowns', nameAr: 'تيجان زيركون' },
  { id: 'demo-dental-bridges', nameAr: 'جسور أسنان' },
  { id: 'demo-full-denture', nameAr: 'طقم أسنان كامل' },
  { id: 'demo-partial-denture', nameAr: 'طقم أسنان جزئي' },
];

export function serviceName(service: Service): string {
  return service.nameAr?.trim() || 'خدمة أسنان';
}

export function useServices() {
  const [services, setServices] = useState<Service[]>(STATIC_DEMO ? FALLBACK_SERVICES : []);
  const [loading, setLoading] = useState(!STATIC_DEMO);

  useEffect(() => {
    if (STATIC_DEMO) return;
    let alive = true;
    publicApi<{ items: Service[] }>('/public/services')
      .then((data) => {
        if (!alive) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setServices(items.length ? items : FALLBACK_SERVICES);
      })
      .catch(() => {
        if (alive) setServices(FALLBACK_SERVICES);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { services, loading };
}
