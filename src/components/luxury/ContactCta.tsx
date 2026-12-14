import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { GoldCoin, GoldRing, GoldSphere, Reveal } from '@/components/Luxury';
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
            <span className="block text-xs text-lab-sand">اتصل بنا</span>
            <span
              dir="ltr"
              className="mt-1 block text-xl font-medium tracking-wide text-lab-cream transition-colors duration-300 group-hover:text-lab-goldlight"
            >
              {PHONE_DISPLAY}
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

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 md:grid-cols-[1.12fr_0.88fr] md:gap-10">
        <div>
          <Reveal>
            <p className="eyebrow">٠٤ / التواصل</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="heading-balance mt-6 text-4xl font-semibold leading-[1.22] text-lab-cream sm:text-5xl sm:leading-[1.18]">
              لطلبات الحالات
              <br />
              <span className="brand-gold">والاستفسارات.</span>
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <ContactActions className="mt-9 max-w-xl" />
          </Reveal>
        </div>

        <div className="luxury-stage relative mx-auto hidden aspect-square w-full max-w-sm md:block" aria-hidden="true">
          <GoldRing className="inset-0 m-auto w-[92%]" hole={63} outer={79} tilt="rotateX(68deg) rotateZ(-24deg)" duration={38} />
          <GoldRing className="inset-0 m-auto w-[58%]" hole={52} outer={72} tilt="rotateX(58deg) rotateZ(34deg)" duration={24} />
          <GoldSphere className="inset-0 m-auto h-20 w-20" />
          <GoldSphere className="bottom-[16%] right-[8%] h-3 w-3 [animation-delay:1.4s]" />
          <span className="gold-dust left-[16%] top-[20%]" />
          <span className="gold-dust right-[22%] top-[12%] [animation-delay:2s]" />
        </div>
      </div>
    </section>
  );
}
