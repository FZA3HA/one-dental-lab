import { useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { Comments } from '@/components/Comments';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { Article } from '@/lib/types';
import { NotFound } from './NotFound';

export function ArticleDetail() {
  const { slug } = useParams();
  const { t, localized } = useLang();
  const { data, loading, error } = useApi<Article>(`/public/articles/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  const title = localized(data.title, data.titleAr);
  return (
    <>
      <Seo title={data.seoTitle ?? title} description={data.seoDescription ?? localized(data.excerpt, data.excerptAr) ?? undefined} />
      <PageHero eyebrow={t('readMore')} title={title} subtitle={localized(data.excerpt, data.excerptAr) ?? undefined} />
      <section className="mx-auto max-w-3xl px-6 py-12">
        <Reveal>{data.coverMedia ? <img src={data.coverMedia.url} alt={data.coverMedia.alt ?? title} className="card mb-8 w-full object-cover" /> : null}<SafeHtml className="text-slate" html={localized(data.body, data.bodyAr)} /></Reveal>
        {data.commentsEnabled ? <Comments contentType="ARTICLE" contentId={data.id} /> : null}
      </section>
    </>
  );
}
