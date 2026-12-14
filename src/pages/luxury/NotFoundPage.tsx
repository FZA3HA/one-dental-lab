import { Link } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Luxury';
import { BRAND } from '@/lib/site';

export function NotFoundPage() {
  return (
    <>
      <Seo
        title={`الصفحة غير موجودة — ${BRAND}`}
        description="الصفحة المطلوبة غير موجودة."
        noindex
      />

      <section className="relative overflow-hidden">
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-grid" />
          <div className="luxury-vignette" />
        </div>
        <div className="relative mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 py-20 text-center">
          <Reveal>
            <p className="eyebrow justify-center">خطأ ٤٠٤</p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="heading-balance mt-6 text-4xl font-semibold leading-tight text-lab-cream sm:text-5xl">
              الصفحة غير موجودة.
            </h1>
          </Reveal>
          <Reveal delay={140}>
            <p className="body-pretty mt-4 max-w-md text-base leading-8 text-lab-sand">
              الرابط الذي فتحته غير متاح. يمكنك العودة إلى الصفحة الرئيسية أو استعراض الخدمات.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/" className="btn-gold">
                العودة للرئيسية
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center border border-lab-gold/30 px-6 py-3 text-sm font-medium text-lab-cream transition-colors duration-300 hover:border-lab-gold hover:text-lab-goldlight"
              >
                الخدمات
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
