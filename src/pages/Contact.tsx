import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { Seo } from '@/components/Seo';
import { ContactForm } from '@/components/ContactForm';
import { WhatsAppLink } from '@/components/WhatsApp';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import type { BusinessSettings } from '@/lib/types';
import { Phone, Envelope, MapPin } from '@phosphor-icons/react';

export function Contact() {
  const { t, localized } = useLang();
  const { data } = useApi<BusinessSettings>('/public/settings');
  return (
    <>
      <Seo title={`${t('contact')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('contact')} title={t('contact')} subtitle={localized(data?.contactInstructions, data?.contactInstructionsAr) ?? undefined} />
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[1fr_1.4fr]">
        <Reveal><div className="card space-y-4 p-6">
          {data?.phone?.length ? data.phone.map((p) => <a key={p} className="flex items-center gap-2 text-sm hover:text-accent" href={`tel:${p}`}><Phone size={16} aria-hidden />{p}</a>) : null}
          <WhatsAppLink settings={data} className="btn btn-secondary px-3 py-2 text-sm" message={localized(data?.contactCta, data?.contactCtaAr) ?? undefined}>واتساب</WhatsAppLink>
          {data?.email ? <a className="flex items-center gap-2 text-sm hover:text-accent" href={`mailto:${data.email}`}><Envelope size={16} aria-hidden />{data.email}</a> : null}
          {data?.address ? <p className="flex items-start gap-2 text-sm text-slate"><MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />{localized(data.address, data.addressAr)}</p> : null}
          {data?.mapsLink ? <a className="btn btn-secondary px-3 py-2 text-sm" href={data.mapsLink} target="_blank" rel="noreferrer">الخريطة</a> : null}
        </div></Reveal>
        <Reveal delay={0.1}><ContactForm /></Reveal>
      </section>
    </>
  );
}
