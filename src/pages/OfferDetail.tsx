import { Link, useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { ContactForm } from '@/components/ContactForm';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { dateTimeFmt, money } from '@/lib/format';
import type { Offer } from '@/lib/types';
import { NotFound } from './NotFound';

export function OfferDetail() {
  const { slug } = useParams();
  const { lang, t, localized } = useLang();
  const { data, loading, error } = useApi<Offer>(`/public/offers/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  const title = localized(data.title, data.titleAr);
  return (
    <>
      <Seo title={data.seoTitle ?? title} description={data.seoDescription ?? localized(data.description, data.descriptionAr) ?? undefined} noindex={data.status !== 'PUBLISHED'} />
      <PageHero eyebrow={t('offers')} title={title} subtitle={localized(data.description, data.descriptionAr) ?? undefined} actions={<Link className="btn btn-accent px-3 py-2" to="/contact">{t('startRequest')}</Link>} />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6"><Reveal>{data.promotionalMedia ? <img src={data.promotionalMedia.url} alt={data.promotionalMedia.alt ?? title} className="card w-full object-cover" /> : null}{data.videoMedia ? <video controls className="card w-full" src={data.videoMedia.url} /> : null}{data.videoUrl ? <a className="btn btn-secondary px-3 py-2" href={data.videoUrl} target="_blank" rel="noreferrer">{lang === 'ar' ? 'شاهد الفيديو' : 'Watch video'}</a> : null}<SafeHtml className="text-slate" html={localized(data.conditions, data.conditionsAr)} /></Reveal></div>
        <Reveal delay={0.1}><div className="card space-y-4 p-6"><div><p className="text-sm text-slate">{lang === 'ar' ? 'السعر الجديد' : 'New price'}</p><p className="text-3xl font-semibold">{data.newPrice ? money(data.newPrice, data.currency, lang === 'ar' ? 'ar' : 'en') : '—'}</p>{data.previousPrice ? <p className="text-sm text-slate line-through">{money(data.previousPrice, data.currency, lang === 'ar' ? 'ar' : 'en')}</p> : null}</div>{data.discountPercent ? <p className="text-sm font-semibold text-accent">{lang === 'ar' ? 'خصم' : 'Discount'} {data.discountPercent}%</p> : null}{data.discountAmount ? <p className="text-sm font-semibold text-accent">{lang === 'ar' ? 'خصم' : 'Discount'} {money(data.discountAmount, data.currency, lang === 'ar' ? 'ar' : 'en')}</p> : null}<dl className="text-sm text-slate">{data.startAt ? <div><dt className="font-semibold text-midnight">{lang === 'ar' ? 'يبدأ' : 'Starts'}</dt><dd>{dateTimeFmt(data.startAt, lang === 'ar' ? 'ar' : 'en', data.timezone)}</dd></div> : null}{data.endAt ? <div className="mt-2"><dt className="font-semibold text-midnight">{lang === 'ar' ? 'ينتهي' : 'Ends'}</dt><dd>{dateTimeFmt(data.endAt, lang === 'ar' ? 'ar' : 'en', data.timezone)}</dd></div> : null}<div className="mt-2"><dt className="font-semibold text-midnight">{lang === 'ar' ? 'المنطقة الزمنية' : 'Timezone'}</dt><dd>{data.timezone}</dd></div></dl></div></Reveal>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-12"><div className="card p-8"><h2 className="text-2xl font-semibold">{t('contact')}</h2><div className="mt-5 max-w-2xl"><ContactForm compact relatedType="OFFER" relatedId={data.id} relatedTitle={title} offerInterest={title} /></div></div></section>
    </>
  );
}
