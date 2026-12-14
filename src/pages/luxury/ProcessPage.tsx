import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Luxury';
import { PageHero } from '@/components/luxury/PageHero';
import { ProcessSteps } from '@/components/luxury/ProcessSteps';
import { ContactCta } from '@/components/luxury/ContactCta';
import { CASE_CHECKLIST } from '@/lib/content';
import { BRAND, PHONE_DISPLAY, PHONE_TEL, STATIC_DEMO } from '@/lib/site';
import { Phone } from '@phosphor-icons/react';

export function ProcessPage() {
  return (
    <>
      <Seo
        title={`طريقة الطلب — ${BRAND}`}
        description="خطوات واضحة لطلب التركيبات: إرسال تفاصيل الحالة، تأكيد التفاصيل، ثم التصنيع والتسليم."
        noindex={STATIC_DEMO}
      />

      <PageHero
        index="٠٢"
        eyebrow="طريقة الطلب"
        title="من التفاصيل"
        highlight="إلى التسليم."
        description="نبدأ بمراجعة احتياج الحالة، ثم نتفق على التفاصيل قبل بدء التصنيع."
      />

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <Reveal>
            <p className="eyebrow">ثلاث خطوات</p>
            <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
              كيف تسير الحالة؟
            </h2>
          </Reveal>

          <div className="mt-12">
            <ProcessSteps />
          </div>

          <Reveal delay={140}>
            <div className="contact-plate mt-12 p-6 sm:p-8">
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="eyebrow">قبل الإرسال</p>
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-lab-sand">
                    {CASE_CHECKLIST.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span aria-hidden className="text-[0.5rem] text-lab-gold">
                          ◆
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={`tel:${PHONE_TEL}`}
                  aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
                  className="btn-gold justify-center"
                >
                  <Phone size={17} weight="fill" aria-hidden />
                  اتصل بنا
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
