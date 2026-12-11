import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SafeHtml } from '@/components/SafeHtml';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { EmptyState } from '@/components/EmptyState';
import type { BusinessSettings, ManagerProfile } from '@/lib/types';

export function About() {
  const { t, localized } = useLang();
  const settings = useApi<BusinessSettings>('/public/settings');
  const manager = useApi<ManagerProfile>('/public/manager');
  const name = settings.data?.name ?? '1D | ONE DENTAL LAB';
  return (
    <>
      <Seo title={`${t('about')} — ${name}`} description={localized(settings.data?.biography, settings.data?.biographyAr) ?? undefined} />
      <PageHero eyebrow={t('about')} title={name} subtitle={localized(settings.data?.businessIntro, settings.data?.businessIntroAr) || 'مختبر أسنان مهني.'} />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal><div className="card aspect-square overflow-hidden bg-ink/5">{settings.data?.logoMedia ? <img src={settings.data.logoMedia.url} alt={name} className="h-full w-full object-cover" /> : null}</div></Reveal>
        <Reveal delay={0.1}><SafeHtml className="text-slate" html={localized(settings.data?.biography, settings.data?.biographyAr)} />{settings.data?.mission ? <h3 className="mt-6 text-lg font-semibold">{localized(settings.data.mission, settings.data.missionAr)}</h3> : null}</Reveal>
      </section>
      {manager.data?.name ? (
        <section className="mx-auto max-w-7xl px-6 py-16"><Reveal><div className="card grid gap-8 p-8 md:grid-cols-[220px_1fr]"><div className="aspect-square overflow-hidden rounded-2xl bg-ink/5">{manager.data.photoMedia ? <img src={manager.data.photoMedia.url} alt={manager.data.name} className="h-full w-full object-cover" /> : null}</div><div><p className="text-xs font-semibold uppercase tracking-wide text-accent">مدير المختبر</p><h2 className="mt-2 text-3xl font-semibold">{localized(manager.data.name, manager.data.nameAr)}</h2>{localized(manager.data.professionalTitle, manager.data.professionalTitleAr) ? <p className="mt-2 text-slate">{localized(manager.data.professionalTitle, manager.data.professionalTitleAr)}</p> : null}<SafeHtml className="mt-4 text-slate" html={localized(manager.data.biography, manager.data.biographyAr)} />{manager.data.qualifications ? <p className="mt-3 text-sm text-slate">{manager.data.qualifications}</p> : null}</div></div></Reveal></section>
      ) : <section className="mx-auto max-w-7xl px-6 py-16"><EmptyState title={t('empty')} /></section>}
    </>
  );
}
