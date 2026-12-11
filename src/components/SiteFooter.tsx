import { Link } from 'react-router-dom';
import { Phone, Envelope, MapPin, WhatsappLogo, FacebookLogo, InstagramLogo, LinkedinLogo } from '@phosphor-icons/react';
import type { BusinessSettings } from '@/lib/types';
import { useLang } from '@/lib/i18n';

export function SiteFooter({ settings }: { settings?: BusinessSettings | null }) {
  const { t, localized } = useLang();
  const name = settings?.name ?? '1D | ONE DENTAL LAB';
  const social = (settings?.social ?? {}) as Record<string, string>;
  return (
    <footer className="mt-24 border-t border-ink/10 bg-midnight text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="body-pretty mt-3 text-sm text-white/70">{localized(settings?.businessIntro, settings?.businessIntroAr) || localized(settings?.biography, settings?.biographyAr) || 'مختبر أسنان مهني.'}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">{t('contact')}</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            {settings?.phone?.length ? settings.phone.map((p) => <li key={p}><a className="inline-flex items-center gap-2 hover:text-white" href={`tel:${p}`}><Phone size={14} aria-hidden />{p}</a></li>) : null}
            {settings?.whatsapp ? <li><a className="inline-flex items-center gap-2 hover:text-white" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><WhatsappLogo size={14} aria-hidden />واتساب</a></li> : null}
            {settings?.email ? <li><a className="inline-flex items-center gap-2 hover:text-white" href={`mailto:${settings.email}`}><Envelope size={14} aria-hidden />{settings.email}</a></li> : null}
            {settings?.address ? <li className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0" aria-hidden />{localized(settings.address, settings.addressAr)}</li> : null}
            {settings?.mapsLink ? <li><a className="hover:text-white" href={settings.mapsLink} target="_blank" rel="noreferrer">الخريطة</a></li> : null}
          </ul>
          {social.facebook || social.instagram || social.linkedin ? <div className="mt-4 flex gap-3">{social.facebook ? <a href={social.facebook} aria-label="فيسبوك" target="_blank" rel="noreferrer"><FacebookLogo size={18} aria-hidden /></a> : null}{social.instagram ? <a href={social.instagram} aria-label="انستغرام" target="_blank" rel="noreferrer"><InstagramLogo size={18} aria-hidden /></a> : null}{social.linkedin ? <a href={social.linkedin} aria-label="لينكدإن" target="_blank" rel="noreferrer"><LinkedinLogo size={18} aria-hidden /></a> : null}</div> : null}
        </div>
        <div>
          <h4 className="text-sm font-semibold">روابط</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link className="hover:text-white" to="/services">{t('services')}</Link></li>
            <li><Link className="hover:text-white" to="/offers">{t('offers')}</Link></li>
            <li><Link className="hover:text-white" to="/portfolio">{t('portfolio')}</Link></li>
            <li><Link className="hover:text-white" to="/contact">{t('contact')}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-white/50">{localized(settings?.footerContent, settings?.footerContentAr) || `© ${new Date().getFullYear()} ${name}.`}</div>
    </footer>
  );
}
