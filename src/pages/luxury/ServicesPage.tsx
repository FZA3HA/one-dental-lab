import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Luxury';
import { PageHero } from '@/components/luxury/PageHero';
import { ServicesList } from '@/components/luxury/ServicesList';
import { ContactCta } from '@/components/luxury/ContactCta';
import { useServices } from '@/lib/useServices';
import { BRAND, STATIC_DEMO } from '@/lib/site';

export function ServicesPage() {
  const { services, loading } = useServices();

  return (
    <>
      <Seo
        title={`الخدمات — ${BRAND}`}
        description="تركيبات ثابتة ومتحركة لطلبات الأطباء والعيادات، مع مراجعة تفاصيل كل حالة قبل التصنيع."
        noindex={STATIC_DEMO}
      />

      <PageHero
        index="٠١"
        eyebrow="الخدمات"
        title="تركيبات ثابتة"
        highlight="ومتحركة."
        description="نستقبل طلبات الأطباء والعيادات ونراجع تفاصيل كل حالة قبل التصنيع."
      >
        <Link
          to="/contact"
          className="btn-gold mt-8"
        >
          اطلب حالة
          <ArrowLeft size={17} weight="bold" aria-hidden />
        </Link>
      </PageHero>

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-[0.72fr_1.28fr] md:gap-16">
          <Reveal>
            <div>
              <p className="eyebrow">قائمة الخدمات</p>
              <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                ما نصنّعه
              </h2>
              <p className="body-pretty mt-4 max-w-sm text-base leading-8 text-lab-sand">
                التركيبات تُنفّذ حسب طلب الطبيب وتفاصيل الحالة.
              </p>
              <p className="mt-3 max-w-sm text-xs leading-6 text-lab-sand/80">
                اضغط على أي خدمة لعرض تفاصيلها والأعمال السابقة.
              </p>
              <div className="gold-rule mt-8 max-w-[8rem]" aria-hidden />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <ServicesList services={services} loading={loading} />
          </Reveal>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
