import { useParams } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { NotFound } from './NotFound';

type Page = { id: string; slug: string; title: string; titleAr?: string | null; seoTitle?: string | null; seoDescription?: string | null; sections: { id: string; title?: string | null; data: unknown; order: number; visible: boolean; type: string; blocks: { id: string; type: string; data: unknown; order: number }[] }[] };

export function Page() {
  const { slug } = useParams();
  const { localized, t } = useLang();
  const { data, loading, error } = useApi<Page>(`/public/pages/${slug}`);
  if (loading) return <p className="mx-auto max-w-7xl px-6 py-24 text-slate">{t('loading')}</p>;
  if (error || !data) return <NotFound />;
  return (
    <>
      <Seo title={data.seoTitle ?? localized(data.title, data.titleAr)} description={data.seoDescription ?? undefined} />
      <PageHero title={localized(data.title, data.titleAr)} />
      <section className="mx-auto max-w-3xl px-6 py-12 space-y-8">{data.sections.map((s) => <Reveal key={s.id}><div className="card p-6">{s.title ? <h2 className="text-xl font-semibold">{s.title}</h2> : null}{renderSectionData(s.data)}</div></Reveal>)}</section>
    </>
  );
}

function renderSectionData(data: unknown) {
  if (!data) return null;
  if (typeof data === 'string') return <SafeHtml className="mt-3 text-slate" html={data} />;
  const d = data as { html?: string; text?: string; title?: string; url?: string; label?: string };
  return <>
    {d.title ? <h2 className="text-xl font-semibold">{d.title}</h2> : null}
    {d.html ? <SafeHtml className="mt-3 text-slate" html={d.html} /> : null}
    {d.text ? <p className="body-pretty mt-3 text-slate">{d.text}</p> : null}
    {d.url && d.label ? <a className="btn btn-secondary mt-4 px-3 py-2" href={d.url}>{d.label}</a> : null}
  </>;
}
