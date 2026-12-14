import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import {
  GoldRing,
  GoldSphere,
  Reveal,
  RevealWords,
  ToothSculpture,
} from '@/components/Luxury';
import { ServicesList } from '@/components/luxury/ServicesList';
import { ProcessSteps } from '@/components/luxury/ProcessSteps';
import { ContactCta } from '@/components/luxury/ContactCta';
import { useServices } from '@/lib/useServices';
import { BRAND, STATIC_DEMO } from '@/lib/site';

export function HomePage() {
  const { services, loading } = useServices();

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

          <div className="luxury-stage relative mx-auto w-full max-w-[28rem] md:max-w-none" aria-hidden="true">
            <span className="ghost-number">٠١</span>
            <div className="orbit-line" />
            <ToothSculpture className="relative z-10 mx-auto w-[min(78vw,24rem)]" />
            <GoldRing className="inset-x-0 -bottom-[3%] mx-auto w-[86%]" />
            <GoldSphere className="right-[7%] top-[13%] z-20 h-5 w-5" />
            <GoldSphere className="left-[9%] top-[40%] z-20 h-3 w-3 [animation-delay:1.1s]" />
            <GoldSphere className="bottom-[24%] right-[14%] z-20 h-2.5 w-2.5 [animation-delay:2.2s]" />
            <span className="gold-dust left-[18%] top-[18%] z-20" />
            <span className="gold-dust bottom-[34%] right-[10%] z-20 [animation-delay:1.6s]" />
            <span className="gold-dust left-[44%] top-[4%] z-20 [animation-delay:3s]" />
          </div>
        </div>
      </section>

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-[0.72fr_1.28fr] md:gap-16">
          <Reveal>
            <div>
              <p className="eyebrow">٠١ / الخدمات</p>
              <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                الخدمات
              </h2>
              <p className="body-pretty mt-4 max-w-sm text-base leading-8 text-lab-sand">
                تركيبات ثابتة ومتحركة، حسب طلب الطبيب.
              </p>
              <div className="gold-rule mt-8 max-w-[8rem]" aria-hidden />
              <Link
                to="/services"
                className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-lab-goldlight"
              >
                كل الخدمات
                <ArrowLeft
                  size={16}
                  weight="bold"
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <ServicesList services={services} loading={loading} limit={4} />
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-lab-gold/15">
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-vignette" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-24 md:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <div>
              <p className="eyebrow">فلسفة العمل</p>
              <p className="heading-balance mt-8 max-w-2xl text-3xl font-semibold leading-[1.3] text-lab-cream sm:text-4xl lg:text-[3.1rem] lg:leading-[1.22]">
                نبدأ بالتفاصيل،
                <br className="hidden sm:block" />{' '}
                <span className="brand-gold">وننتهي بتركيبة في مكانها.</span>
              </p>
              <div className="gold-rule mt-10 max-w-[10rem]" aria-hidden />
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
          <div className="luxury-stage relative mx-auto w-full max-w-[21rem]" aria-hidden="true">
            <ToothSculpture className="relative z-10 mx-auto w-[82%] [transform:scaleX(-1)]" />
            <GoldRing
              className="inset-x-0 bottom-[7%] mx-auto w-full"
              tilt="rotateX(70deg) rotateZ(14deg)"
              duration={36}
            />
            <GoldSphere className="right-[8%] top-[22%] z-20 h-3.5 w-3.5 [animation-delay:0.7s]" />
            <span className="gold-dust left-[16%] top-[24%]" />
          </div>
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
