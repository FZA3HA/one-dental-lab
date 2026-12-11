import { useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { Comments } from '@/components/Comments';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { PortfolioItem } from '@/lib/types';
import { NotFound } from './NotFound';

export function PortfolioDetail() {
  const { slug } = useParams();
  const { t, localized } = useLang();
  const { data, loading, error } = useApi<PortfolioItem>(`/public/portfolio/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  const title = localized(data.title, data.titleAr);
  const gallery = data.gallery ?? [];
  return (
    <>
      <Seo title={data.seoTitle ?? title} description={data.seoDescription ?? localized(data.description, data.descriptionAr) ?? undefined} />
      <PageHero eyebrow={t('portfolio')} title={title} subtitle={localized(data.description, data.descriptionAr) ?? undefined} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        <Reveal><div className="grid gap-4 sm:grid-cols-2">{data.coverMedia?.kind === 'VIDEO' ? <video controls className="card w-full object-cover sm:col-span-2" src={data.coverMedia.url} /> : data.coverMedia ? <img src={data.coverMedia.url} alt={data.coverMedia.alt ?? title} className="card w-full object-cover sm:col-span-2" /> : null}{gallery.map((g) => <figure key={g.id} className="card overflow-hidden">{g.media.kind === 'VIDEO' ? <video controls className="aspect-[4/3] w-full object-cover" src={g.media.url} /> : <img src={g.media.thumbnailUrl ?? g.media.url} alt={g.media.alt ?? g.caption ?? title} className="aspect-[4/3] w-full object-cover" loading="lazy" />}{g.caption ? <figcaption className="p-3 text-sm text-slate">{g.caption}</figcaption> : null}</figure>)}{data.videoUrl ? <video controls className="card w-full sm:col-span-2" src={data.videoUrl} /> : null}</div></Reveal>
        {data.technicalDetails ? <Reveal delay={0.1}><div className="card mt-8 p-6"><h2 className="text-lg font-semibold">{t('about')}</h2><SafeHtml className="mt-3 text-sm text-slate" html={localized(data.technicalDetails, data.technicalDetailsAr)} /></div></Reveal> : null}
        {data.commentsEnabled ? <Comments contentType="PORTFOLIO" contentId={data.id} /> : null}
      </section>
    </>
  );
}
