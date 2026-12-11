import { useEffect, useRef, useState } from 'react';
import { Seo } from '@/components/Seo';
import { applyDir } from '@/lib/i18n';
import { publicApi } from '@/lib/api';
import {
  GoldCoin,
  GoldRing,
  GoldSphere,
  Reveal,
  RevealWords,
  ToothSculpture,
} from '@/components/Luxury';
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
  const [waNoteOpen, setWaNoteOpen] = useState(false);
  const waRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!waNoteOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!waRef.current?.contains(event.target as Node)) setWaNoteOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setWaNoteOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [waNoteOpen]);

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
              <span className="block truncate text-[0.68rem] font-semibold tracking-normal text-lab-cream sm:text-sm sm:tracking-wide">
                <span className="sm:hidden">ONE DENTAL</span>
                <span className="hidden sm:inline">{BRAND}</span>
              </span>
              <span className="mt-1 block text-xs text-lab-gold">معمل أسنان</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="التنقل الرئيسي">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="nav-link text-sm font-medium text-lab-sand transition-colors duration-300 hover:text-lab-goldlight">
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
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-grid" />
        </div>
        <nav className="relative mx-auto flex min-h-full max-w-6xl flex-col px-5 py-6" aria-label="قائمة الجوال">
          {links.map(([label, href], index) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between gap-4 border-b border-lab-gold/15 py-5"
            >
              <span className="flex min-w-0 items-center gap-4">
                <GoldCoin size={34}>{arabicNumber(index + 1)}</GoldCoin>
                <span className="truncate text-2xl font-medium text-lab-cream">{label}</span>
              </span>
              <span aria-hidden className="h-px w-6 bg-lab-gold/40" />
            </a>
          ))}
          <p className="mt-auto border-t border-lab-gold/15 pb-20 pt-6 text-sm leading-7 text-lab-sand">
            بيانات التواصل قيد التحديث.
          </p>
        </nav>
      </div>

      <main id="main">
        <section id="top" className="relative overflow-hidden border-b border-lab-gold/15">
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
                  <a href="#services" className="btn-gold">
                    استعرض الخدمات
                    <ArrowDown size={17} weight="bold" aria-hidden />
                  </a>
                  <a href="#process" className="group inline-flex items-center gap-2 text-sm font-medium text-lab-cream transition-colors duration-300 hover:text-lab-goldlight">
                    طريقة الطلب
                    <span aria-hidden className="h-px w-8 bg-lab-gold transition-all duration-500 group-hover:w-12" />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={260}>
                <div className="mt-9 hidden flex-wrap items-center gap-x-5 gap-y-2 border-t border-lab-gold/15 pt-5 text-xs text-lab-sand md:flex">
                  <span>تركيبات ثابتة</span>
                  <span aria-hidden className="text-[0.5rem] text-lab-gold/70">◆</span>
                  <span>تركيبات متحركة</span>
                  <span aria-hidden className="text-[0.5rem] text-lab-gold/70">◆</span>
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

        <section id="services" aria-labelledby="services-title" className="scroll-mt-20 border-b border-lab-gold/15 bg-lab-coal">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-[0.72fr_1.28fr] md:gap-16">
            <Reveal>
              <div>
                <p className="eyebrow">٠١ / الخدمات</p>
                <h2 id="services-title" className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                  الخدمات
                </h2>
                <p className="body-pretty mt-4 max-w-sm text-base leading-8 text-lab-sand">تركيبات ثابتة ومتحركة، حسب طلب الطبيب.</p>
                <div className="gold-rule mt-8 max-w-[8rem]" aria-hidden />
              </div>
            </Reveal>

            <Reveal delay={120}>
              {loading ? (
                <div aria-hidden className="border-t border-lab-gold/20">
                  {[0, 1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex items-center justify-between border-b border-lab-gold/15 py-6">
                      <span className="h-5 w-2/5 animate-pulse bg-lab-cream/10" />
                      <span className="h-10 w-10 animate-pulse rounded-full bg-lab-cream/10" />
                    </div>
                  ))}
                </div>
              ) : services.length ? (
                <ul className="border-t border-lab-gold/20">
                  {services.map((service, index) => (
                    <li key={service.id} className="service-row group flex items-center justify-between gap-6 border-b border-lab-gold/15 py-5 sm:py-6">
                      <span className="min-w-0 text-xl font-medium text-lab-cream transition-colors duration-300 group-hover:text-lab-goldlight sm:text-2xl">
                        {serviceName(service)}
                      </span>
                      <GoldCoin size={40}>{arabicNumber(index + 1)}</GoldCoin>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-lab-gold/20 py-8 text-sm leading-7 text-lab-sand">
                  لا توجد خدمات منشورة حاليًا. تواصل معنا لمعرفة المتاح.
                </p>
              )}
            </Reveal>
          </div>
        </section>

        <section aria-label="فلسفة العمل" className="relative overflow-hidden border-b border-lab-gold/15">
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
                  <br className="hidden sm:block" /> <span className="brand-gold">وننتهي بتركيبة في مكانها.</span>
                </p>
                <div className="gold-rule mt-10 max-w-[10rem]" aria-hidden />
              </div>
            </Reveal>
            <div className="luxury-stage relative mx-auto w-full max-w-[21rem]" aria-hidden="true">
              <ToothSculpture className="relative z-10 mx-auto w-[82%] [transform:scaleX(-1)]" />
              <GoldRing className="inset-x-0 bottom-[7%] mx-auto w-full" tilt="rotateX(70deg) rotateZ(14deg)" duration={36} />
              <GoldSphere className="right-[8%] top-[22%] z-20 h-3.5 w-3.5 [animation-delay:0.7s]" />
              <span className="gold-dust left-[16%] top-[24%]" />
            </div>
          </div>
        </section>

        <section id="process" aria-labelledby="process-title" className="scroll-mt-20 border-b border-lab-gold/15 bg-lab-coal">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal>
                <div>
                  <p className="eyebrow">٠٢ / طريقة الطلب</p>
                  <h2 id="process-title" className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                    طريقة الطلب
                  </h2>
                </div>
              </Reveal>
              <Reveal delay={100}>
                <p className="body-pretty max-w-sm text-sm leading-7 text-lab-sand">من تفاصيل الحالة إلى التسليم، بخطوات واضحة.</p>
              </Reveal>
            </div>

            <ol className="process-grid mt-12 grid gap-6 md:grid-cols-3 md:gap-7">
              {steps.map((step, index) => (
                <li key={step.title} className="h-full">
                  <Reveal delay={index * 110} className="h-full">
                    <div className="lux-card">
                      <div className="flex items-center justify-between gap-4">
                        <GoldCoin size={46}>{arabicNumber(index + 1)}</GoldCoin>
                        <span aria-hidden className="gold-rule w-16 opacity-70" />
                      </div>
                      <h3 className="mt-8 text-xl font-medium text-lab-cream">{step.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-lab-sand">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-20 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <Reveal>
              <div>
                <p className="eyebrow">٠٣ / عن المعمل</p>
                <h2 id="about-title" className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                  معمل أسنان متخصص
                </h2>
                <p className="body-pretty mt-5 max-w-md text-base leading-8 text-lab-sand">
                  في تصنيع التركيبات الثابتة والمتحركة لطلبات الأطباء والعيادات، مع متابعة مباشرة لكل حالة.
                </p>

                <div className="luxury-stage relative mt-10 aspect-square w-52" aria-hidden="true">
                  <GoldRing className="inset-0 m-auto w-[88%]" hole={64} outer={80} duration={38} />
                  <div className="absolute inset-0 m-auto grid h-24 w-24 place-items-center rounded-full border border-lab-gold/25 bg-lab-coal/80 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
                    <img src={markImage} alt="" className="h-11 w-11 object-contain" />
                  </div>
                  <GoldSphere className="right-[6%] top-[16%] z-20 h-3 w-3 [animation-delay:1.8s]" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <dl className="border-t border-lab-gold/20">
                {points.map((point, index) => (
                  <div key={point.title} className="grid grid-cols-[2.5rem_1fr] items-start gap-4 border-b border-lab-gold/15 py-5 sm:py-6">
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
        </section>

        <section id="contact" aria-labelledby="contact-title" className="relative scroll-mt-20 overflow-hidden border-t border-lab-gold/20 bg-lab-coal">
          <div className="luxury-canvas" aria-hidden="true">
            <div className="luxury-glow" />
            <div className="luxury-grid" />
            <div className="luxury-vignette" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 md:grid-cols-[1.1fr_0.9fr] md:gap-10">
            <div>
              <Reveal>
                <p className="eyebrow">٠٤ / التواصل</p>
                <h2 id="contact-title" className="heading-balance mt-6 text-4xl font-semibold leading-[1.22] text-lab-cream sm:text-5xl sm:leading-[1.18]">
                  لطلبات الحالات
                  <br />
                  <span className="brand-gold">والاستفسارات.</span>
                </h2>
              </Reveal>
              <Reveal delay={120}>
                <div className="contact-plate mt-9 max-w-md p-6 sm:p-7">
                  <div className="flex items-center gap-4">
                    <GoldCoin size={52}>
                      <img src={markImage} alt="" className="h-7 w-7 object-contain brightness-[0.25]" />
                    </GoldCoin>
                    <div>
                      <p className="text-base font-medium leading-7 text-lab-cream">بيانات التواصل قيد التحديث.</p>
                      <p className="mt-1 text-xs leading-6 text-lab-sand">سيتم نشر البيانات هنا فور توفرها.</p>
                    </div>
                  </div>
                </div>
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

          <div className="relative border-t border-lab-gold/15">
            <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:pb-8">
              <div className="sm:pl-24">
                <div className="flex flex-col gap-3 text-sm text-lab-sand sm:flex-row sm:items-center sm:justify-between">
                  <p>© {arabicNumber(year)} {BRAND}. جميع الحقوق محفوظة.</p>
                  <p>معمل أسنان لطلبات الأطباء والعيادات.</p>
                </div>
              </div>

              <div className="mt-8 flex flex-col items-center border-t border-lab-gold/10 pt-8">
                <div className="relative">
                  <span aria-hidden className="dev-orb-aura" />
                  <span aria-hidden className="dev-orb-orbit" />
                  <a
                    href="https://fza3ha.github.io/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="تواصل مع المطور — يفتح الموقع في نافذة جديدة"
                    className="dev-orb"
                  >
                    <span aria-hidden className="dev-orb-star">✦</span>
                    <span className="dev-orb-text">
                      <span>تواصل</span>
                      <span className="dev-orb-text-gold">مع المطور</span>
                    </span>
                  </a>
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <span aria-hidden className="h-px w-6 bg-lab-gold/30" />
                  <p className="text-[0.62rem] tracking-[0.22em] text-lab-sand/60">
                    <span dir="ltr">Created by FZA3HA</span>
                  </p>
                  <span aria-hidden className="h-px w-6 bg-lab-gold/30" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div
        ref={waRef}
        className="fixed bottom-5 left-5 z-50 sm:bottom-6 sm:left-6"
      >
        <div
          id="contact-note"
          role="status"
          className={`${waNoteOpen ? 'wa-note' : 'hidden'} absolute bottom-full left-0 mb-3`}
        >
          <p className="text-sm font-medium leading-6 text-lab-cream">بيانات التواصل قيد التحديث.</p>
          <p className="mt-1 text-xs leading-5 text-lab-sand">سيتم تفعيل زر واتساب بعد نشر الرقم الرسمي.</p>
        </div>
        <button
          type="button"
          onClick={() => setWaNoteOpen((open) => !open)}
          aria-expanded={waNoteOpen}
          aria-controls="contact-note"
          aria-label="واتساب — بيانات التواصل قيد التحديث"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-lab-green text-white shadow-[0_10px_30px_rgba(18,140,74,0.35)] ring-1 ring-lab-gold/40 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(18,140,74,0.45)] sm:h-16 sm:w-16"
        >
          <span aria-hidden className="pointer-events-none absolute inset-[3px] rounded-full border border-white/15" />
          <WhatsappLogo size={28} weight="fill" aria-hidden />
        </button>
      </div>
    </div>
  );
}
