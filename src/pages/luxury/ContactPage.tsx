import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Luxury';
import { PageHero } from '@/components/luxury/PageHero';
import { ContactActions } from '@/components/luxury/ContactCta';
import { CASE_CHECKLIST } from '@/lib/content';
import { BRAND, STATIC_DEMO } from '@/lib/site';

export function ContactPage() {
  return (
    <>
      <Seo
        title={`تواصل — ${BRAND}`}
        description="تواصل مع معمل ONE DENTAL LABORATORY لطلبات الحالات والاستفسارات عبر الهاتف."
        noindex={STATIC_DEMO}
      />

      <PageHero
        index="٠٤"
        eyebrow="التواصل"
        title="لطلبات الحالات"
        highlight="والاستفسارات."
        description="اتصل مباشرة، أو استخدم زر واتساب الظاهر على الشاشة."
      />

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
          <Reveal>
            <div>
              <p className="eyebrow">بيانات التواصل</p>
              <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                نستقبل طلبك.
              </h2>
              <p className="body-pretty mt-4 max-w-md text-base leading-8 text-lab-sand">
                للطلبات والاستفسارات، تواصل معنا عبر الهاتف أو واتساب.
              </p>

              <ContactActions className="mt-8 max-w-lg" showContactLink={false} />

              <Link
                to="/process"
                className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-lab-goldlight"
              >
                طريقة الطلب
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
            <div className="contact-plate p-6 sm:p-8">
              <p className="eyebrow">قبل الإرسال</p>
              <h2 className="mt-5 text-xl font-medium text-lab-cream">جهّز تفاصيل الحالة</h2>
              <ul className="mt-5 space-y-4 text-sm leading-7 text-lab-sand">
                {CASE_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span aria-hidden className="mt-2 text-[0.5rem] text-lab-gold">
                      ◆
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-7 border-t border-lab-gold/15 pt-5 text-sm leading-7 text-lab-sand">
                نراجع تفاصيل الطلب قبل بدء التصنيع، ونبقى على تواصل حتى استلام الحالة.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
