import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { dateTimeFmt, money } from '@/lib/format';
import type { Offer } from '@/lib/types';

export function Offers() {
  const { lang, t, localized } = useLang();
  const { data, loading } = useApi<Offer[]>('/public/offers');
  return (
    <>
      <Seo title={`${t('offers')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('offers')} title={t('offers')} subtitle={lang === 'ar' ? 'العروض المنشورة وتاريخ الانتهاء من الإعدادات. العروض المنتهية تختفي تلقائياً.' : 'Published offers with saved schedules. Expired offers disappear automatically.'} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.length ? <div className="grid gap-6 md:grid-cols-2">{data.map((o) => <Reveal key={o.id}><Link to={`/offers/${o.slug}`} className="card block p-6 transition hover:-translate-y-1"><h2 className="text-xl font-semibold">{localized(o.title, o.titleAr)}</h2><p className="body-pretty mt-2 text-sm text-slate">{localized(o.description, o.descriptionAr) ?? ''}</p>{o.newPrice ? <p className="mt-3 text-lg font-semibold">{money(o.newPrice, o.currency, lang === 'ar' ? 'ar' : 'en')}{o.previousPrice ? <span className="ml-2 text-sm text-slate line-through">{money(o.previousPrice, o.currency, lang === 'ar' ? 'ar' : 'en')}</span> : null}</p> : null}{o.endAt ? <p className="mt-3 text-xs text-slate">{lang === 'ar' ? 'تنتهي' : 'Ends'} {dateTimeFmt(o.endAt, lang === 'ar' ? 'ar' : 'en', o.timezone)}</p> : null}<span className="mt-4 inline-block text-sm font-medium text-accent">{t('viewDetails')}</span></Link></Reveal>)}</div> : <EmptyState title={t('empty')} description={lang === 'ar' ? 'لا توجد عروض نشطة.' : 'No active offers.'} />}
      </section>
    </>
  );
}
