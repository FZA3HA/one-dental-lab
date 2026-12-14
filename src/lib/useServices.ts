import { useEffect, useState } from 'react';
import { publicApi } from '@/lib/api';
import { STATIC_DEMO } from '@/lib/site';

export type MediaAsset = {
  id: string;
  kind?: string | null;
  url?: string | null;
  externalUrl?: string | null;
  thumbnailUrl?: string | null;
  alt?: string | null;
  caption?: string | null;
  mimeType?: string | null;
  width?: number | null;
  height?: number | null;
};

export type ServiceMedia = {
  id: string;
  role?: string | null;
  order?: number | null;
  media?: MediaAsset | null;
};

export type ServiceFeature = {
  id: string;
  label?: string | null;
  labelAr?: string | null;
  order?: number | null;
};

export type ServiceCategory = {
  id?: string;
  slug?: string | null;
  name?: string | null;
  nameAr?: string | null;
};

export type Service = {
  id: string;
  slug?: string | null;
  name?: string | null;
  nameAr?: string | null;
  shortDescription?: string | null;
  shortDescriptionAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  features?: ServiceFeature[];
  media?: ServiceMedia[];
  videoUrl?: string | null;
  category?: ServiceCategory | null;
};

export type WorkMedia = {
  id: string;
  kind: 'image' | 'video';
  url: string;
  poster?: string | null;
  caption?: string | null;
  alt?: string | null;
};

const FALLBACK_DESCRIPTION = 'تركيبة تُصنع حسب تفاصيل الحالة، مع مراجعة الطلب قبل التصنيع.';

export const FALLBACK_SERVICES: Service[] = [
  {
    id: 'demo-ceramic-crowns',
    slug: 'ceramic-crowns',
    nameAr: 'تيجان خزفية',
    shortDescriptionAr: 'تيجان خزفية تُصنع حسب تفاصيل الحالة.',
    descriptionAr:
      'نستقبل تفاصيل الحالة من الطبيب، ونراجع الشكل واللون قبل التصنيع. تُصنع التاج حسب الطلب، مع متابعة حتى التسليم.',
    features: [
      { id: 'ceramic-1', labelAr: 'مراجعة تفاصيل الحالة قبل التصنيع.' },
      { id: 'ceramic-2', labelAr: 'تأكيد الشكل واللون مع الطبيب.' },
      { id: 'ceramic-3', labelAr: 'متابعة الحالة حتى التسليم.' },
    ],
  },
  {
    id: 'demo-zirconia-crowns',
    slug: 'zirconia-crowns',
    nameAr: 'تيجان زيركون',
    shortDescriptionAr: 'تيجان زيركون تُصنع حسب طلب الطبيب.',
    descriptionAr:
      'تُصنع تيجان الزيركون حسب تفاصيل الحالة التي يرسلها الطبيب، مع مراجعة التفاصيل قبل بدء العمل.',
    features: [
      { id: 'zirconia-1', labelAr: 'تصنيع حسب تفاصيل الحالة.' },
      { id: 'zirconia-2', labelAr: 'مراجعة الطلب قبل التصنيع.' },
      { id: 'zirconia-3', labelAr: 'تواصل مباشر لمتابعة الحالة.' },
    ],
  },
  {
    id: 'demo-dental-bridges',
    slug: 'dental-bridges',
    nameAr: 'جسور أسنان',
    shortDescriptionAr: 'جسور لتعويض الأسنان المفقودة حسب الحالة.',
    descriptionAr:
      'تُصنع الجسور حسب تفاصيل الحالة وعدد الوحدات المطلوبة، بعد مراجعة الطلب وتأكيد التفاصيل.',
    features: [
      { id: 'bridges-1', labelAr: 'مراجعة عدد الوحدات المطلوبة.' },
      { id: 'bridges-2', labelAr: 'تأكيد التفاصيل قبل التصنيع.' },
      { id: 'bridges-3', labelAr: 'متابعة حتى استلام الحالة.' },
    ],
  },
  {
    id: 'demo-full-denture',
    slug: 'full-denture',
    nameAr: 'طقم أسنان كامل',
    shortDescriptionAr: 'طقم أسنان كامل يُصنع حسب تفاصيل الحالة.',
    descriptionAr:
      'نستقبل تفاصيل الحالة لطقم الأسنان الكامل، ونراجع المتطلبات قبل التصنيع، مع متابعة حتى التسليم.',
    features: [
      { id: 'full-1', labelAr: 'مراجعة تفاصيل الحالة.' },
      { id: 'full-2', labelAr: 'تأكيد المتطلبات قبل التصنيع.' },
      { id: 'full-3', labelAr: 'متابعة حتى التسليم.' },
    ],
  },
  {
    id: 'demo-partial-denture',
    slug: 'partial-denture',
    nameAr: 'طقم أسنان جزئي',
    shortDescriptionAr: 'طقم جزئي يُصنع حسب تفاصيل الحالة.',
    descriptionAr:
      'يُصنع الطقم الجزئي حسب تفاصيل الحالة التي يرسلها الطبيب، بعد مراجعة الطلب وتأكيد التفاصيل.',
    features: [
      { id: 'partial-1', labelAr: 'مراجعة تفاصيل الحالة.' },
      { id: 'partial-2', labelAr: 'تأكيد الطلب قبل التصنيع.' },
      { id: 'partial-3', labelAr: 'متابعة الحالة حتى التسليم.' },
    ],
  },
];

export function serviceName(service: Service): string {
  return service.nameAr?.trim() || 'خدمة أسنان';
}

export function serviceSlug(service: Service): string {
  return service.slug?.trim() || service.id;
}

export function serviceDescription(service: Service): string {
  return service.descriptionAr?.trim() || service.shortDescriptionAr?.trim() || FALLBACK_DESCRIPTION;
}

export function serviceSummary(service: Service): string {
  return service.shortDescriptionAr?.trim() || serviceDescription(service);
}

export function serviceFeatures(service: Service): string[] {
  return (service.features ?? [])
    .map((feature) => feature.labelAr?.trim())
    .filter((label): label is string => Boolean(label));
}

const API_ORIGIN = (import.meta.env.VITE_API_URL ?? '').replace(/\/api\/?$/, '');

export function mediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

export function serviceWorks(service: Service): WorkMedia[] {
  const works: WorkMedia[] = [];
  const seen = new Set<string>();

  for (const entry of service.media ?? []) {
    const media = entry.media;
    if (!media) continue;
    const url = mediaUrl(media.url ?? media.externalUrl);
    if (!url || seen.has(url)) continue;

    const kind = media.kind?.toUpperCase();
    const isVideo = kind === 'VIDEO' || media.mimeType?.startsWith('video/');
    const isImage = kind === 'IMAGE' || media.mimeType?.startsWith('image/');
    if (!isVideo && !isImage) continue;

    seen.add(url);
    works.push({
      id: entry.id,
      kind: isVideo ? 'video' : 'image',
      url,
      poster: mediaUrl(media.thumbnailUrl),
      caption: media.caption?.trim() || null,
      alt: media.alt?.trim() || null,
    });
  }

  const videoUrl = mediaUrl(service.videoUrl);
  if (videoUrl && !seen.has(videoUrl)) {
    works.push({
      id: `${service.id}-video`,
      kind: 'video',
      url: videoUrl,
      caption: null,
      alt: null,
    });
  }

  return works;
}

export function videoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.endsWith('youtube.com')) {
      const id = parsed.searchParams.get('v') ?? parsed.pathname.split('/').filter(Boolean).pop();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.endsWith('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }

  return null;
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

export function useService(slug?: string) {
  const fallback = FALLBACK_SERVICES.find((service) => serviceSlug(service) === slug) ?? null;
  const [service, setService] = useState<Service | null>(STATIC_DEMO ? fallback : null);
  const [loading, setLoading] = useState(!STATIC_DEMO && Boolean(slug));
  const [notFound, setNotFound] = useState(STATIC_DEMO ? !fallback : false);

  useEffect(() => {
    if (!slug) {
      setService(null);
      setNotFound(true);
      setLoading(false);
      return;
    }

    if (STATIC_DEMO) {
      const match = FALLBACK_SERVICES.find((item) => serviceSlug(item) === slug) ?? null;
      setService(match);
      setNotFound(!match);
      setLoading(false);
      return;
    }

    let alive = true;
    setLoading(true);
    setNotFound(false);

    publicApi<Service>(`/public/services/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!alive) return;
        setService(data);
      })
      .catch((error: { status?: number } | null) => {
        if (!alive) return;
        const match = FALLBACK_SERVICES.find((item) => serviceSlug(item) === slug) ?? null;
        if (error?.status === 404) {
          setService(null);
          setNotFound(true);
        } else {
          setService(match);
          setNotFound(!match);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [slug]);

  return { service, loading, notFound };
}
