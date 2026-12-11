import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { Testimonial } from '@/lib/types';

export function Testimonials() {
  const { t, localized } = useLang();
  const { data, loading } = useApi<Testimonial[]>('/public/testimonials');
  return (
    <>
      <Seo title={`${t('testimonials')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('testimonials')} title={t('testimonials')} subtitle={t('empty')} />
      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.map((tm) => <Reveal key={tm.id}><blockquote className="card p-6"><p className="body-pretty text-sm text-slate">{localized(tm.review, tm.reviewAr)}</p><footer className="mt-4 text-sm font-semibold">{localized(tm.dentistName, tm.dentistNameAr)}{tm.clinicName ? ` — ${tm.clinicName}` : ''}{tm.professionalTitle ? <span className="block text-xs font-normal text-slate">{tm.professionalTitle}</span> : null}</footer>{tm.videoUrl ? <a className="mt-3 inline-block text-sm text-accent" href={tm.videoUrl} target="_blank" rel="noreferrer">{t('viewDetails')}</a> : null}</blockquote></Reveal>)}</div> : <EmptyState title={t('empty')} />}
      </section>
    </>
  );
}
