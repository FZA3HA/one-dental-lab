import { Link, useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { ContactForm } from '@/components/ContactForm';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { money } from '@/lib/format';
import type { Service } from '@/lib/types';
import { NotFound } from './NotFound';

export function ServiceDetail() {
  const { slug } = useParams();
  const { t, localized } = useLang();
  const { data, loading, error } = useApi<Service>(`/public/services/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  const title = localized(data.name, data.nameAr);
  const images = data.media?.filter((m) => m.media.kind === 'IMAGE') ?? [];
  return (
    <>
      <Seo title={data.seoTitle ?? title} description={data.seoDescription ?? localized(data.shortDescription, data.shortDescriptionAr) ?? undefined} />
      <PageHero eyebrow={data.category ? localized(data.category.name, data.category.nameAr) : t('services')} title={title} subtitle={localized(data.shortDescription, data.shortDescriptionAr) ?? undefined} actions={<><Link className="btn btn-accent px-3 py-2" to="/contact">{t('startRequest')}</Link><Link className="btn btn-secondary px-3 py-2" to="/pricing">{t('requestPricing')}</Link></>} />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1.2fr_1fr]">
        <Reveal><div className="space-y-4">{images.length ? images.map((m) => <img key={m.id} src={m.media.url} alt={m.media.alt ?? title} className="card w-full object-cover" loading="lazy" />) : null}{data.videoUrl ? <video controls className="card w-full" src={data.videoUrl} /> : null}</div></Reveal>
        <Reveal delay={0.1}><div className="card p-6"><p className="text-3xl font-semibold">{data.price ? money(data.price, data.currency, 'ar') : 'حسب الطلب'}</p>{data.previousPrice ? <p className="mt-1 text-sm text-slate line-through">{money(data.previousPrice, data.currency, 'ar')}</p> : null}{data.unit ? <p className="mt-1 text-sm text-slate">{data.unit}</p> : null}{data.pricingNotes ? <p className="body-pretty mt-3 text-sm text-slate">{data.pricingNotes}</p> : null}{data.features?.length ? <ul className="mt-6 space-y-2">{data.features.map((f) => <li key={f.id} className="flex gap-2 text-sm"><span className="text-accent">✓</span>{localized(f.label, f.labelAr)}</li>)}</ul> : null}<SafeHtml className="mt-6 text-sm text-slate" html={localized(data.description, data.descriptionAr)} /></div></Reveal>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-12"><div className="card p-8"><h2 className="text-2xl font-semibold">{t('contact')}</h2><div className="mt-5 max-w-2xl"><ContactForm compact relatedType="SERVICE" relatedId={data.id} relatedTitle={title} serviceInterest={title} /></div></div></section>
    </>
  );
}
