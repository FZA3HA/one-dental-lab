import { useEffect, useState } from 'react';
import { Seo } from '@/components/Seo';
import { applyDir } from '@/lib/i18n';
import { publicApi } from '@/lib/api';
import markImage from '@/assets/brand/mark.png';
import { ArrowDown, List, WhatsappLogo, X } from '@phosphor-icons/react';

type Service = {
  id: string;
  name?: string | null;
  nameAr?: string | null;
};

const BRAND = 'ONE DENTAL LABORATORY';
const STATIC_DEMO = typeof __STATIC_DEMO__ !== 'undefined' && __STATIC_DEMO__;

const FALLBACK_SERVICES: Service[] = [
  { id: 'demo-ceramic-crowns', nameAr: 'تيجان خزفية' },
  { id: 'demo-zirconia-crowns', nameAr: 'تيجان زيركون' },
  { id: 'demo-dental-bridges', nameAr: 'جسور أسنان' },
  { id: 'demo-full-denture', nameAr: 'طقم أسنان كامل' },
  { id: 'demo-partial-denture', nameAr: 'طقم أسنان جزئي' },
];

const links = [
  ['الخدمات', '#services'],
  ['طريقة الطلب', '#process'],
  ['عن المعمل', '#about'],
  ['تواصل', '#contact'],
] as const;

const steps = [
  { title: 'أرسل تفاصيل الحالة', text: 'نوع التركيب وعدد الوحدات وأي صور متاحة.' },
  { title: 'تأكيد التفاصيل', text: 'نراجع الطلب ونتفق على التفاصيل قبل بدء التصنيع.' },
  { title: 'التصنيع والتسليم', text: 'نصنّع الحالة ونتابع معك حتى التسليم.' },
];

const points = [
  { title: 'تصنيع حسب الطلب', text: 'كل تركيبة تُصنع حسب تفاصيل الحالة.' },
  { title: 'مراجعة قبل التصنيع', text: 'نتفق على التفاصيل قبل بدء العمل.' },
  { title: 'متابعة حتى التسليم', text: 'نبقى على تواصل حتى استلام الحالة.' },
];

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function arabicNumber(value: number): string {
  return String(value)
    .split('')
    .map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit)
    .join('');
}

function serviceName(service: Service): string {
  return service.nameAr?.trim() || 'خدمة أسنان';
}

export function SimpleApp() {
  const [services, setServices] = useState<Service[]>(STATIC_DEMO ? FALLBACK_SERVICES : []);
  const [loading, setLoading] = useState(!STATIC_DEMO);
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

  useEffect(() => {
    applyDir('ar');
    if (STATIC_DEMO) return;
    let alive = true;
    publicApi<{ items: Service[] }>('/public/services')
      .then((data) => {
        if (!alive) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setServices(items.length ? items : FALLBACK_SERVICES);
      })
      .catch(() => {
        if (alive) setServices(FALLBACK_SERVICES);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-lab-night text-lab-cream">
      <Seo
        title={`${BRAND} — معمل أسنان`}
        description="معمل أسنان لتصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات."
        noindex={STATIC_DEMO}
      />

      <a href="#main" className="skip-link">
        تجاوز إلى المحتوى
      </a>

      <header className="sticky top-0 z-40 border-b border-lab-gold/20 bg-lab-night/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={BRAND}>
            <img src={markImage} alt="" className="h-10 w-10 shrink-0 object-contain" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xs font-semibold tracking-wide text-lab-cream sm:text-sm">{BRAND}</span>
              <span className="mt-1 block text-xs text-lab-gold">معمل أسنان</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="التنقل الرئيسي">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="text-sm font-medium text-lab-sand transition-colors duration-300 hover:text-lab-goldlight">
                {label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="flex h-11 w-11 items-center justify-center border border-lab-gold/30 text-lab-cream transition-colors duration-300 hover:border-lab-gold hover:bg-lab-gold hover:text-lab-night lg:hidden"
          >
            {menuOpen ? <X size={20} aria-hidden /> : <List size={20} aria-hidden />}
          </button>
        </div>
      </header>

      <div
        id="mobile-nav"
        className={`fixed inset-x-0 bottom-0 top-20 z-30 overflow-y-auto border-t border-lab-gold/15 bg-lab-night lg:hidden ${menuOpen ? 'block' : 'hidden'}`}
      >
        <nav className="mx-auto flex min-h-full max-w-6xl flex-col px-5 py-6" aria-label="قائمة الجوال">
          {links.map(([label, href], index) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="flex items-baseline justify-between gap-4 border-b border-lab-gold/15 py-5"
            >
              <span className="text-2xl font-medium text-lab-cream">{label}</span>
              <span className="text-sm tabular-nums text-lab-gold">{arabicNumber(index + 1)}</span>
            </a>
          ))}
          <p className="mt-auto border-t border-lab-gold/15 pt-6 pb-20 text-sm leading-7 text-lab-sand">
            بيانات التواصل قيد التحديث.
          </p>
        </nav>
      </div>

      <main id="main">
        <section id="top" className="relative overflow-hidden border-b border-lab-gold/15">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-16 lg:py-24">
            <div>
              <p className="flex items-center gap-3 text-sm font-medium text-lab-gold">
                <span aria-hidden className="h-px w-10 bg-lab-gold" />
                معمل أسنان لطلبات الأطباء والعيادات
              </p>
              <h1 className="heading-balance mt-6 max-w-2xl text-4xl font-semibold leading-tight text-lab-cream sm:text-5xl lg:text-6xl">
                كل تركيبة تبدأ من <span className="brand-gold">تفاصيل الحالة.</span>
              </h1>
              <p className="body-pretty mt-6 max-w-xl text-base leading-8 text-lab-sand sm:text-lg sm:leading-9">
                تيجان، زيركون، جسور، وأطقم أسنان. نستقبل تفاصيل الحالة ونراجعها قبل التصنيع.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href="#services"
                  className="group inline-flex items-center gap-2 border-b border-lab-gold pb-1 text-sm font-medium text-lab-cream transition-colors duration-300 hover:text-lab-goldlight"
                >
                  الخدمات
                  <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
                </a>
              </div>
            </div>

            <div className="relative w-full max-w-sm justify-self-start md:justify-self-end">
              <div aria-hidden className="absolute -bottom-3 -left-3 h-full w-full border border-lab-gold/30" />
              <div className="relative border border-lab-gold/20 bg-lab-coal px-6 py-10 sm:px-8 sm:py-12">
                <img src={markImage} alt="" className="mx-auto h-36 w-36 object-contain sm:h-40 sm:w-40" />
                <p className="mt-6 text-center text-sm font-semibold tracking-wide text-lab-cream">{BRAND}</p>
                <p className="mt-1 text-center text-xs text-lab-sand">معمل أسنان</p>
                <div className="mt-8 flex items-center justify-center gap-3">
                  <span aria-hidden className="h-px w-8 bg-lab-gold/50" />
                  <span className="text-xs text-lab-gold">لطلبات الأطباء والعيادات</span>
                  <span aria-hidden className="h-px w-8 bg-lab-gold/50" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" aria-labelledby="services-title" className="scroll-mt-20 border-b border-lab-gold/15 bg-lab-coal">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-[0.75fr_1.25fr] md:gap-16">
            <div>
              <p className="text-sm font-medium text-lab-gold">٠١ / الخدمات</p>
              <h2 id="services-title" className="mt-4 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                الخدمات
              </h2>
              <p className="body-pretty mt-4 max-w-sm text-base leading-8 text-lab-sand">تركيبات ثابتة ومتحركة، حسب طلب الطبيب.</p>
            </div>

            <div>
              {loading ? (
                <div aria-hidden className="border-t border-lab-gold/20">
                  {[0, 1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex items-center justify-between border-b border-lab-gold/15 py-6">
                      <span className="h-5 w-2/5 animate-pulse bg-lab-cream/10" />
                      <span className="h-4 w-6 animate-pulse bg-lab-cream/10" />
                    </div>
                  ))}
                </div>
              ) : services.length ? (
                <ul className="border-t border-lab-gold/20">
                  {services.map((service, index) => (
                    <li key={service.id} className="flex items-baseline justify-between gap-6 border-b border-lab-gold/15 py-5 sm:py-6">
                      <span className="min-w-0 text-xl font-medium text-lab-cream sm:text-2xl">{serviceName(service)}</span>
                      <span className="shrink-0 text-sm tabular-nums text-lab-gold">{arabicNumber(index + 1)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-lab-gold/20 py-8 text-sm leading-7 text-lab-sand">
                  لا توجد خدمات منشورة حاليًا. تواصل معنا لمعرفة المتاح.
                </p>
              )}
            </div>
          </div>
        </section>

        <section aria-label="فلسفة العمل" className="relative overflow-hidden border-b border-lab-gold/15">
          <img
            src={markImage}
            alt=""
            aria-hidden
            className="pointer-events-none absolute -left-16 top-1/2 hidden h-80 w-80 -translate-y-1/2 object-contain opacity-10 md:block"
          />
          <div className="relative mx-auto max-w-6xl px-5 py-20 sm:py-24">
            <span aria-hidden className="block h-px w-16 bg-lab-gold" />
            <p className="heading-balance mt-8 max-w-3xl text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl lg:text-5xl">
              نبدأ بالتفاصيل،
              <br className="hidden sm:block" /> <span className="brand-gold">وننتهي بتركيبة في مكانها.</span>
            </p>
          </div>
        </section>

        <section id="process" aria-labelledby="process-title" className="scroll-mt-20 border-b border-lab-gold/15 bg-lab-coal">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-medium text-lab-gold">٠٢ / طريقة الطلب</p>
                <h2 id="process-title" className="mt-4 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                  طريقة الطلب
                </h2>
              </div>
              <p className="body-pretty max-w-sm text-sm leading-7 text-lab-sand">من تفاصيل الحالة إلى التسليم، بخطوات واضحة.</p>
            </div>

            <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
              {steps.map((step, index) => (
                <li key={step.title} className="border-t border-lab-gold/30 pt-5">
                  <span className="text-sm tabular-nums text-lab-gold">{arabicNumber(index + 1)}</span>
                  <h3 className="mt-4 text-xl font-medium text-lab-cream">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-lab-sand">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-20 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div>
              <p className="text-sm font-medium text-lab-gold">٠٣ / عن المعمل</p>
              <h2 id="about-title" className="mt-4 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                معمل أسنان متخصص
              </h2>
              <p className="body-pretty mt-5 max-w-md text-base leading-8 text-lab-sand">
                في تصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات، مع متابعة مباشرة لكل حالة.
              </p>
            </div>

            <dl className="border-t border-lab-gold/20">
              {points.map((point, index) => (
                <div key={point.title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-lab-gold/15 py-5 sm:py-6">
                  <span className="text-sm tabular-nums text-lab-gold">{arabicNumber(index + 1)}</span>
                  <div>
                    <dt className="text-lg font-medium text-lab-cream">{point.title}</dt>
                    <dd className="mt-1 text-sm leading-7 text-lab-sand">{point.text}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 border-t border-lab-gold/20 bg-lab-coal">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <p className="text-sm font-medium text-lab-gold">٠٤ / التواصل</p>
            <h2 id="contact-title" className="heading-balance mt-6 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
              لطلبات الحالات
              <br /> والاستفسارات.
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-lab-sand">بيانات التواصل قيد التحديث.</p>
          </div>

          <div className="border-t border-lab-gold/15">
            <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:pb-8 sm:pl-24">
              <div className="flex flex-col gap-3 text-sm text-lab-sand sm:flex-row sm:items-center sm:justify-between">
                <p>© {year} {BRAND}. جميع الحقوق محفوظة.</p>
                <p>معمل أسنان لطلبات الأطباء والعيادات.</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-lab-gold/10 pt-4 text-xs text-lab-sand/70">
                <span dir="ltr" className="tracking-wide">
                  Created by FZA3HA
                </span>
                <span aria-hidden className="text-lab-gold/40">
                  —
                </span>
                <a
                  href="https://fza3ha.github.io/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-lab-gold underline-offset-4 transition-colors duration-300 hover:text-lab-goldlight hover:underline"
                >
                  تواصل مع المطور
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <span
        aria-hidden="true"
        className="pointer-events-none fixed bottom-5 left-5 z-50 flex h-14 w-14 select-none items-center justify-center rounded-full bg-lab-green text-white shadow-[0_10px_30px_rgba(18,140,74,0.35)] ring-1 ring-white/20 sm:bottom-6 sm:left-6 sm:h-16 sm:w-16"
      >
        <WhatsappLogo size={28} weight="fill" aria-hidden />
      </span>
    </div>
  );
}
