import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { Reveal, RevealWords } from '@/components/Luxury';
import { LogoShowcase } from '@/components/luxury/LogoShowcase';
import { ProcessSteps } from '@/components/luxury/ProcessSteps';
import { ContactCta } from '@/components/luxury/ContactCta';
import { BRAND, STATIC_DEMO } from '@/lib/site';

export function HomePage() {
  return (
    <>
      <Seo
        title={`${BRAND} — معمل أسنان`}
        description="معمل أسنان لتصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات."
        noindex={STATIC_DEMO}
      />

      <section className="relative overflow-hidden border-b border-lab-gold/15">
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-grid" />
          <div className="luxury-vignette" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-12 sm:gap-14 sm:pt-20 md:grid-cols-[1.04fr_0.96fr] md:gap-6 lg:pb-28 lg:pt-24">
          <div className="relative z-10">
            <Reveal>
              <p className="eyebrow">معمل أسنان لطلبات الأطباء والعيادات</p>
            </Reveal>
            <Reveal delay={90}>
              <h1 className="heading-balance mt-6 text-[2.5rem] font-semibold leading-[1.2] text-lab-cream sm:text-6xl lg:text-[4.15rem] lg:leading-[1.14]">
                كل تركيبة تبدأ من <span className="brand-gold">تفاصيل الحالة.</span>
              </h1>
            </Reveal>
            <RevealWords
              text="تيجان، زيركون، جسور، وأطقم أسنان. نستقبل تفاصيل الحالة ونراجعها قبل التصنيع."
              className="body-pretty mt-5 max-w-xl text-base leading-8 text-lab-sand sm:text-lg sm:leading-9"
            />
            <Reveal delay={180}>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Link to="/services" className="btn-gold">
                  استعرض الخدمات
                  <ArrowLeft size={17} weight="bold" aria-hidden />
                </Link>
                <Link
                  to="/process"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-lab-cream transition-colors duration-300 hover:text-lab-goldlight"
                >
                  طريقة الطلب
                  <span aria-hidden className="h-px w-8 bg-lab-gold transition-all duration-500 group-hover:w-12" />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-9 hidden flex-wrap items-center gap-x-5 gap-y-2 border-t border-lab-gold/15 pt-5 text-xs text-lab-sand md:flex">
                <span>تركيبات ثابتة</span>
                <span aria-hidden className="text-[0.5rem] text-lab-gold/70">
                  ◆
                </span>
                <span>تركيبات متحركة</span>
                <span aria-hidden className="text-[0.5rem] text-lab-gold/70">
                  ◆
                </span>
                <span>متابعة لكل حالة</span>
              </div>
            </Reveal>
          </div>

          <div className="relative mx-auto w-full max-w-[24rem] md:max-w-[23rem]">
            <LogoShowcase />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-lab-gold/15">
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-vignette" />
        </div>
        <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:py-24">
          <Reveal>
            <div>
              <p className="eyebrow justify-center">فلسفة العمل</p>
              <p className="heading-balance mx-auto mt-8 max-w-2xl text-3xl font-semibold leading-[1.3] text-lab-cream sm:text-4xl lg:text-[3.1rem] lg:leading-[1.22]">
                نبدأ بالتفاصيل،
                <br className="hidden sm:block" />{' '}
                <span className="brand-gold">وننتهي بتركيبة في مكانها.</span>
              </p>
              <div className="gold-rule mx-auto mt-10 max-w-[10rem]" aria-hidden />
              <Link
                to="/about"
                className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-lab-goldlight"
              >
                عن المعمل
                <ArrowLeft
                  size={16}
                  weight="bold"
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <div>
                <p className="eyebrow">٠٢ / طريقة الطلب</p>
                <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                  طريقة الطلب
                </h2>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="max-w-sm">
                <p className="body-pretty text-sm leading-7 text-lab-sand">
                  من تفاصيل الحالة إلى التسليم، بخطوات واضحة.
                </p>
                <Link
                  to="/process"
                  className="group mt-4 inline-flex items-center gap-2 text-sm font-medium text-lab-goldlight"
                >
                  تفاصيل الخطوات
                  <ArrowLeft
                    size={16}
                    weight="bold"
                    aria-hidden
                    className="transition-transform duration-300 group-hover:-translate-x-1"
                  />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="mt-12">
            <ProcessSteps />
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
