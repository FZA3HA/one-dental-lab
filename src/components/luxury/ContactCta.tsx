import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { GoldCoin, Reveal } from '@/components/Luxury';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';
import { Phone } from '@phosphor-icons/react';

export function ContactActions({
  className = '',
  showContactLink = true,
}: {
  className?: string;
  showContactLink?: boolean;
}) {
  return (
    <div className={`contact-plate p-6 sm:p-7 ${className}`}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={`tel:${PHONE_TEL}`}
          aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
          className="group flex items-center gap-4"
        >
          <GoldCoin size={48}>
            <Phone size={18} weight="fill" aria-hidden />
          </GoldCoin>
          <span>
            <span className="block text-sm font-medium text-lab-cream transition-colors duration-300 group-hover:text-lab-goldlight">
              اتصل بنا
            </span>
          </span>
        </a>

        {showContactLink ? (
          <Link to="/contact" className="btn-gold justify-center">
            صفحة التواصل
            <ArrowLeft size={16} weight="bold" aria-hidden />
          </Link>
        ) : null}
      </div>
      <p className="mt-5 border-t border-lab-gold/15 pt-4 text-xs leading-6 text-lab-sand">
        الطلبات والاستفسارات عبر الهاتف.
      </p>
    </div>
  );
}

export function ContactCta() {
  return (
    <section className="relative overflow-hidden border-t border-lab-gold/20 bg-lab-coal">
      <div className="luxury-canvas" aria-hidden="true">
        <div className="luxury-glow" />
        <div className="luxury-grid" />
        <div className="luxury-vignette" />
      </div>

      <div className="relative mx-auto max-w-3xl px-5 py-16 text-center sm:py-20">
        <div>
          <Reveal>
            <p className="eyebrow justify-center">٠٤ / التواصل</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="heading-balance mt-6 text-4xl font-semibold leading-[1.22] text-lab-cream sm:text-5xl sm:leading-[1.18]">
              لطلبات الحالات
              <br />
              <span className="brand-gold">والاستفسارات.</span>
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <ContactActions className="mx-auto mt-9 max-w-xl text-right" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
