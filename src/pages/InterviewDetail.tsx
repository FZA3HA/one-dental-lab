import { useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { Comments } from '@/components/Comments';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { Interview } from '@/lib/types';
import { NotFound } from './NotFound';

export function InterviewDetail() {
  const { slug } = useParams();
  const { lang, t, localized } = useLang();
  const { data, loading, error } = useApi<Interview>(`/public/interviews/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  const title = localized(data.title, data.titleAr);
  const videoSrc = data.videoMedia?.url ?? data.videoUrl;
  const isExternal = videoSrc?.startsWith('http');
  return (
    <>
      <Seo title={data.seoTitle ?? title} description={data.seoDescription ?? localized(data.description, data.descriptionAr) ?? undefined} />
      <PageHero eyebrow={t('interviews')} title={title} subtitle={localized(data.description, data.descriptionAr) ?? undefined} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        <Reveal><div className="card aspect-video overflow-hidden bg-ink/5">{data.coverMedia ? <img src={data.coverMedia.url} alt={data.coverMedia.alt ?? title} className="h-full w-full object-cover" /> : null}</div></Reveal>
        {videoSrc ? <Reveal delay={0.1}><div className="mt-6">{isExternal && (videoSrc.includes('youtube.com') || videoSrc.includes('youtu.be') || videoSrc.includes('vimeo.com')) ? <a className="btn btn-accent px-3 py-2" href={videoSrc} target="_blank" rel="noreferrer">{lang === 'ar' ? 'شاهد المقابلة' : 'Watch interview'}</a> : <video controls className="card w-full" src={videoSrc} />}</div></Reveal> : null}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]"><SafeHtml className="text-slate" html={localized(data.transcript, null)} /><div className="card p-6"><h2 className="text-lg font-semibold">{data.guestName}</h2>{data.guestProfessionalInfo ? <p className="mt-2 text-sm text-slate">{data.guestProfessionalInfo}</p> : null}</div></div>
        {data.commentsEnabled ? <Comments contentType="INTERVIEW" contentId={data.id} /> : null}
      </section>
    </>
  );
}
