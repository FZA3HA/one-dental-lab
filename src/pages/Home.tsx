import { Link } from 'react-router-dom';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { TaglineReveal } from '@/components/TaglineReveal';
import { EmptyState } from '@/components/EmptyState';
import { CardSkeleton } from '@/components/Skeleton';
import { SafeHtml } from '@/components/SafeHtml';
import { ContactForm } from '@/components/ContactForm';
import { SendMessageButton } from '@/components/SendMessageButton';
import { money, dateFmt } from '@/lib/format';
import type { Service, Offer, PortfolioItem, Testimonial, Interview, Article, BusinessSettings, ManagerProfile } from '@/lib/types';

type HomeData = { settings: BusinessSettings | null; manager: ManagerProfile | null; services: Service[]; portfolio: PortfolioItem[]; offers: Offer[]; testimonials: Testimonial[]; interviews: Interview[]; articles: Article[] };

export function Home() {
  const { t, localized } = useLang();
  const { data, loading, error } = useApi<HomeData>('/public/home');
  const name = data?.settings?.name ?? '1D | ONE DENTAL LAB';
  return (
    <>
      <Seo title={data?.settings?.seoTitle ?? name} description={data?.settings?.seoDescription ?? undefined} canonical={data?.settings?.canonicalUrl ?? undefined} ogImage={data?.settings?.ogImageMedia?.url ?? undefined} />
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-16 pt-16 md:pb-24 md:pt-24 lg:grid-cols-2">
        <Reveal>
          <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">{name}</p>
          <h1 className="hero-text-gradient heading-balance max-w-[680px] text-5xl font-semibold leading-tight md:text-6xl">{data?.settings?.name ?? '1D | ONE DENTAL LAB'}</h1>
          <p className="body-pretty mt-5 max-w-[680px] text-lg text-slate">{localized(data?.settings?.businessIntro, data?.settings?.businessIntroAr) || localized(data?.settings?.biography, data?.settings?.biographyAr) || 'مختبر أسنان مهني يخدم الأطباء والعيادات.'}</p>
          <div className="mt-7 flex flex-wrap gap-3"><SendMessageButton className="btn btn-primary px-3 py-2" /><Link className="btn btn-secondary px-3 py-2" to="/pricing">{t('requestPricing')}</Link></div>
        </Reveal>
        <Reveal delay={0.1}><div className="card flex aspect-[4/3] items-center justify-center overflow-hidden bg-ink/5">{(data?.settings?.ogImageMedia ?? data?.settings?.logoMedia) ? <img src={(data.settings?.ogImageMedia ?? data.settings?.logoMedia)?.url} alt={name} className="h-full w-full object-cover" /> : <span className="text-5xl font-semibold text-midnight">1D</span>}</div></Reveal>
      </section>

      <TaglineReveal text="عمل دقيق لكل حالة. جودة تحافظ على ابتسامة المريض." />

      <section className="mx-auto max-w-7xl px-6 py-16">
        <Reveal><h2 className="heading-balance text-4xl font-semibold">{t('services')}</h2></Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? [0,1,2].map((i) => <CardSkeleton key={i} />) : error ? <p role="alert" className="text-sm text-slate">{t('error')}</p> : data?.services.length ? data.services.map((s) => (
            <Reveal key={s.id}><Link to={`/services/${s.slug}`} className="card block h-full p-6 transition hover:-translate-y-1 hover:shadow-premium"><h3 className="text-xl font-semibold">{localized(s.name, s.nameAr)}</h3><p className="body-pretty mt-2 text-sm text-slate">{localized(s.shortDescription, s.shortDescriptionAr) ?? ''}</p><p className="mt-4 text-sm font-semibold">{s.price ? money(s.price, s.currency, 'ar') : 'حسب الطلب'}</p></Link></Reveal>
          )) : <EmptyState title={t('empty')} description="لم تتم إضافة خدمات بعد." />}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <Reveal><h2 className="heading-balance text-4xl font-semibold">{t('offers')}</h2></Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {data?.offers.length ? data.offers.map((o) => <Reveal key={o.id}><Link to={`/offers/${o.slug}`} className="card block p-6 transition hover:-translate-y-1"><h3 className="text-xl font-semibold">{localized(o.title, o.titleAr)}</h3><p className="body-pretty mt-2 text-sm text-slate">{localized(o.description, o.descriptionAr) ?? ''}</p>{o.endAt ? <p className="mt-3 text-xs text-slate">تنتهي {dateFmt(o.endAt, 'ar')}</p> : null}</Link></Reveal>) : <EmptyState title={t('empty')} />}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <Reveal><h2 className="heading-balance text-4xl font-semibold">{t('portfolio')}</h2></Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.portfolio.length ? data.portfolio.map((p) => <Reveal key={p.id}><Link to={`/portfolio/${p.slug}`} className="card block overflow-hidden transition hover:-translate-y-1"><div className="aspect-[4/3] bg-ink/5">{p.coverMedia ? <img src={p.coverMedia.url} alt={p.coverMedia.alt ?? localized(p.title, p.titleAr)} className="h-full w-full object-cover" loading="lazy" /> : null}</div><div className="p-5"><h3 className="text-lg font-semibold">{localized(p.title, p.titleAr)}</h3><p className="body-pretty mt-2 text-sm text-slate">{localized(p.description, p.descriptionAr) ?? ''}</p></div></Link></Reveal>) : <EmptyState title={t('empty')} />}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <Reveal><h2 className="heading-balance text-4xl font-semibold">{t('testimonials')}</h2></Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.testimonials.length ? data.testimonials.map((tm) => <Reveal key={tm.id}><blockquote className="card p-6"><p className="body-pretty text-sm text-slate">{localized(tm.review, tm.reviewAr)}</p><footer className="mt-4 text-sm font-semibold">{localized(tm.dentistName, tm.dentistNameAr)}{tm.clinicName ? ` — ${tm.clinicName}` : ''}</footer></blockquote></Reveal>) : <EmptyState title={t('empty')} />}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="card p-8 md:p-12"><Reveal><h2 className="heading-balance text-4xl font-semibold">{t('contact')}</h2><div className="mt-6 max-w-2xl"><ContactForm compact /></div></Reveal></div>
      </section>

      {data?.manager?.name ? <section className="mx-auto max-w-7xl px-6 py-16"><Reveal><h2 className="text-4xl font-semibold">{localized(data.manager.name, data.manager.nameAr)}</h2>{localized(data.manager.professionalTitle, data.manager.professionalTitleAr) ? <p className="mt-2 text-slate">{localized(data.manager.professionalTitle, data.manager.professionalTitleAr)}</p> : null}<SafeHtml className="mt-4 max-w-prose text-slate" html={localized(data.manager.biography, data.manager.biographyAr)} /></Reveal></section> : null}
    </>
  );
}
