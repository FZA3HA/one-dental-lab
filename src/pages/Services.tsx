import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { CardSkeleton } from '@/components/Skeleton';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { money } from '@/lib/format';
import type { Service } from '@/lib/types';

export function Services() {
  const { t, localized } = useLang();
  const { data, loading, error } = useApi<{ items: Service[]; categories: { id: string; slug: string; name: string; nameAr?: string | null }[] }>('/public/services');
  return (
    <>
      <Seo title={`${t('services')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('services')} title={t('services')} subtitle="خدمات مهنية للأطباء والعيادات." actions={<Link className="btn btn-accent px-3 py-2" to="/contact">{t('startRequest')}</Link>} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[0,1,2].map((i) => <CardSkeleton key={i} />)}</div> : error ? <p role="alert">{t('error')}</p> : data?.items.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.items.map((s) => <Reveal key={s.id}><Link to={`/services/${s.slug}`} className="card block h-full p-6 transition hover:-translate-y-1 hover:shadow-premium"><h2 className="text-xl font-semibold">{localized(s.name, s.nameAr)}</h2><p className="body-pretty mt-2 text-sm text-slate">{localized(s.shortDescription, s.shortDescriptionAr) ?? ''}</p><p className="mt-4 text-sm font-semibold">{s.price ? money(s.price, s.currency, 'ar') : 'حسب الطلب'}</p><span className="mt-4 inline-block text-sm font-medium text-accent">{t('viewDetails')}</span></Link></Reveal>)}</div> : <EmptyState title={t('empty')} description="لم تتم إضافة خدمات بعد." />}
      </section>
    </>
  );
}
