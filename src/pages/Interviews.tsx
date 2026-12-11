import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { dateFmt } from '@/lib/format';
import type { Interview } from '@/lib/types';

export function Interviews() {
  const { lang, t, localized } = useLang();
  const { data, loading } = useApi<Interview[]>('/public/interviews');
  return (
    <>
      <Seo title={`${t('interviews')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('interviews')} title={t('interviews')} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.map((i) => <Reveal key={i.id}><Link to={`/interviews/${i.slug}`} className="card block overflow-hidden transition hover:-translate-y-1"><div className="aspect-video bg-ink/5">{i.coverMedia ? <img src={i.coverMedia.url} alt={i.coverMedia.alt ?? localized(i.title, i.titleAr)} className="h-full w-full object-cover" loading="lazy" /> : null}</div><div className="p-5"><p className="text-xs text-slate">{dateFmt(i.publishedAt, lang === 'ar' ? 'ar' : 'en')}</p><h2 className="mt-1 text-lg font-semibold">{localized(i.title, i.titleAr)}</h2><p className="mt-1 text-sm text-slate">{i.guestName}</p><span className="mt-3 inline-block text-sm font-medium text-accent">{t('viewDetails')}</span></div></Link></Reveal>)}</div> : <EmptyState title={t('empty')} />}
      </section>
    </>
  );
}
