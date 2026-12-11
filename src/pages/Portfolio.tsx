import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { PortfolioItem } from '@/lib/types';

export function Portfolio() {
  const { t, localized } = useLang();
  const { data, loading } = useApi<{ items: PortfolioItem[]; categories: { id: string; slug: string; name: string; nameAr?: string | null }[] }>('/public/portfolio');
  return (
    <>
      <Seo title={`${t('portfolio')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('portfolio')} title={t('portfolio')} subtitle="حالات ومحتوى منشور. لا ننشر معلومات مرضى خاصة." />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.items.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <Reveal key={p.id}><Link to={`/portfolio/${p.slug}`} className="card block overflow-hidden transition hover:-translate-y-1"><div className="aspect-[4/3] bg-ink/5">{p.coverMedia?.kind === 'VIDEO' ? <video src={p.coverMedia.url} className="h-full w-full object-cover" muted preload="metadata" /> : p.coverMedia ? <img src={p.coverMedia.thumbnailUrl ?? p.coverMedia.url} alt={p.coverMedia.alt ?? localized(p.title, p.titleAr)} className="h-full w-full object-cover" loading="lazy" /> : null}</div><div className="p-5">{p.featured ? <span className="mb-2 inline-block rounded-full bg-accent/10 px-2 py-1 text-xs text-accent">مثبّت</span> : null}<h2 className="text-lg font-semibold">{localized(p.title, p.titleAr)}</h2><p className="body-pretty mt-2 text-sm text-slate">{localized(p.description, p.descriptionAr) ?? ''}</p><span className="mt-3 inline-block text-sm font-medium text-accent">{t('viewDetails')}</span></div></Link></Reveal>)}</div> : <EmptyState title={t('empty')} />}
      </section>
    </>
  );
}
