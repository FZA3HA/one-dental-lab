import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { dateFmt } from '@/lib/format';
import type { Article } from '@/lib/types';

export function Articles() {
  const { lang, t, localized } = useLang();
  const { data, loading } = useApi<Article[]>('/public/articles');
  return (
    <>
      <Seo title={`${lang === 'ar' ? 'مقالات' : 'Articles'} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={lang === 'ar' ? 'مقالات' : 'Articles'} title={lang === 'ar' ? 'مقالات' : 'Articles'} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.map((a) => <Reveal key={a.id}><Link to={`/articles/${a.slug}`} className="card block overflow-hidden transition hover:-translate-y-1"><div className="aspect-video bg-ink/5">{a.coverMedia ? <img src={a.coverMedia.url} alt={a.coverMedia.alt ?? localized(a.title, a.titleAr)} className="h-full w-full object-cover" loading="lazy" /> : null}</div><div className="p-5"><p className="text-xs text-slate">{dateFmt(a.publishedAt, lang === 'ar' ? 'ar' : 'en')}</p><h2 className="mt-1 text-lg font-semibold">{localized(a.title, a.titleAr)}</h2><p className="body-pretty mt-2 text-sm text-slate">{localized(a.excerpt, a.excerptAr) ?? ''}</p><span className="mt-3 inline-block text-sm font-medium text-accent">{t('readMore')}</span></div></Link></Reveal>)}</div> : <EmptyState title={t('empty')} />}
      </section>
    </>
  );
}
