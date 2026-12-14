import { Seo } from '@/components/Seo';
import { GoldCoin, GoldRing, GoldSphere, Reveal } from '@/components/Luxury';
import { PageHero } from '@/components/luxury/PageHero';
import { ContactCta } from '@/components/luxury/ContactCta';
import { POINTS } from '@/lib/content';
import { BRAND, STATIC_DEMO, arabicNumber } from '@/lib/site';
import logoImage from '@/assets/brand/logo.png';

export function AboutPage() {
  return (
    <>
      <Seo
        title={`عن المعمل — ${BRAND}`}
        description="معمل أسنان متخصص في تصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات."
        noindex={STATIC_DEMO}
      />

      <PageHero
        index="٠٣"
        eyebrow="عن المعمل"
        title="معمل أسنان"
        highlight="متخصص."
        description="في تصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات، مع متابعة مباشرة لكل حالة."
      />

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-20 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
          <Reveal>
            <div className="luxury-stage relative mx-auto w-full max-w-md">
              <div className="logo-frame relative z-10 p-8 sm:p-12">
                <img
                  src={logoImage}
                  alt={BRAND}
                  className="mx-auto h-44 w-auto object-contain sm:h-52"
                />
              </div>
              <GoldRing
                className="inset-x-0 -bottom-12 mx-auto w-[88%]"
                hole={62}
                outer={80}
                tilt="rotateX(72deg) rotateZ(10deg)"
                duration={36}
              />
              <GoldSphere className="absolute -right-2 top-6 z-20 h-4 w-4 [animation-delay:0.9s]" />
              <span className="gold-dust left-[8%] top-[14%]" />
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow">فلسفة العمل</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="heading-balance mt-6 text-3xl font-semibold leading-[1.28] text-lab-cream sm:text-4xl lg:text-[2.9rem] lg:leading-[1.22]">
                نبدأ بالتفاصيل،
                <br className="hidden sm:block" />{' '}
                <span className="brand-gold">وننتهي بتركيبة في مكانها.</span>
              </h2>
            </Reveal>
            <Reveal delay={140}>
              <p className="body-pretty mt-6 max-w-xl text-base leading-8 text-lab-sand">
                كل تركيبة تُصنع حسب تفاصيل الحالة. نراجع الطلب قبل بدء التصنيع، ونبقى على تواصل
                حتى استلام الحالة.
              </p>
            </Reveal>

            <Reveal delay={200}>
              <dl className="mt-10 border-t border-lab-gold/20">
                {POINTS.map((point, index) => (
                  <div
                    key={point.title}
                    className="grid grid-cols-[2.5rem_1fr] items-start gap-4 border-b border-lab-gold/15 py-5 sm:py-6"
                  >
                    <GoldCoin size={32}>{arabicNumber(index + 1)}</GoldCoin>
                    <div>
                      <dt className="text-lg font-medium text-lab-cream">{point.title}</dt>
                      <dd className="mt-1 text-sm leading-7 text-lab-sand">{point.text}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
