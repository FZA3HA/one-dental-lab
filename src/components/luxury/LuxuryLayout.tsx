import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { List, Phone, WhatsappLogo, X } from '@phosphor-icons/react';
import { GoldCoin } from '@/components/Luxury';
import { applyDir } from '@/lib/i18n';
import {
  BRAND,
  DEVELOPER_URL,
  NAV_ITEMS,
  PHONE_DISPLAY,
  PHONE_TEL,
  WHATSAPP_URL,
  arabicNumber,
} from '@/lib/site';
import logoImage from '@/assets/brand/logo.png';

const year = new Date().getFullYear();

function navClass({ isActive }: { isActive: boolean }) {
  return `nav-link text-sm font-medium transition-colors duration-300 ${
    isActive ? 'is-active text-lab-goldlight' : 'text-lab-sand hover:text-lab-goldlight'
  }`;
}

export function LuxuryLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    applyDir('ar');
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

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
      <a href="#main" className="skip-link">
        تخطى إلى المحتوى
      </a>

      <header className="sticky top-0 z-40 border-b border-lab-gold/20 bg-lab-night/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:h-24">
          <Link
            to="/"
            className="flex min-w-0 items-center"
            aria-label={`${BRAND} — الصفحة الرئيسية`}
          >
            <img
              src={logoImage}
              alt={BRAND}
              className="h-14 w-auto shrink-0 object-contain sm:h-[4.5rem]"
            />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={navClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${PHONE_TEL}`}
              aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
              className="inline-flex items-center gap-2 border border-lab-gold/30 px-3 py-2.5 text-sm font-medium text-lab-cream transition-colors duration-300 hover:border-lab-gold hover:bg-lab-gold hover:text-lab-night sm:px-4"
            >
              <Phone size={15} weight="fill" aria-hidden />
              <span>اتصل بنا</span>
            </a>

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
        </div>
      </header>

      <div
        id="mobile-nav"
        className={`fixed inset-x-0 bottom-0 top-20 z-30 overflow-y-auto border-t border-lab-gold/15 bg-lab-night sm:top-24 lg:hidden ${
          menuOpen ? 'block' : 'hidden'
        }`}
      >
        <div className="luxury-canvas" aria-hidden="true">
          <div className="luxury-glow" />
          <div className="luxury-grid" />
        </div>

        <nav className="relative mx-auto flex min-h-full max-w-6xl flex-col px-5 py-6" aria-label="قائمة التنقل">
          {NAV_ITEMS.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-4 border-b border-lab-gold/15 py-5 ${
                  isActive ? 'text-lab-goldlight' : 'text-lab-cream'
                }`
              }
            >
              <span className="flex min-w-0 items-center gap-4">
                <GoldCoin size={34}>{arabicNumber(index + 1)}</GoldCoin>
                <span className="truncate text-2xl font-medium">{item.label}</span>
              </span>
              <span aria-hidden className="h-px w-6 bg-lab-gold/40" />
            </NavLink>
          ))}

          <div className="mt-auto border-t border-lab-gold/15 pb-20 pt-6">
            <a
              href={`tel:${PHONE_TEL}`}
              aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
              className="flex items-center gap-3 text-lab-cream"
            >
              <GoldCoin size={38}>
                <Phone size={15} weight="fill" aria-hidden />
              </GoldCoin>
              <span>
                <span className="block text-xs text-lab-sand">اتصل بنا</span>
                <span dir="ltr" className="mt-1 block text-base font-medium tracking-wide">
                  {PHONE_DISPLAY}
                </span>
              </span>
            </a>

            <p className="mt-5 text-sm leading-7 text-lab-sand">
              معمل أسنان لطلبات الأطباء والعيادات.
            </p>
          </div>
        </nav>
      </div>

      <main id="main">
        <Outlet />
      </main>

      <footer className="relative overflow-hidden border-t border-lab-gold/20 bg-lab-coal">
        <div className="mx-auto max-w-6xl px-5 pb-28 pt-14 sm:pb-10">
          <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_0.9fr]">
            <div>
              <Link to="/" aria-label={`${BRAND} — الصفحة الرئيسية`} className="inline-flex">
                <img src={logoImage} alt={BRAND} className="h-24 w-auto object-contain" />
              </Link>
              <p className="mt-5 max-w-xs text-sm leading-7 text-lab-sand">
                معمل أسنان لطلبات الأطباء والعيادات. نستقبل تفاصيل الحالة ونراجعها قبل التصنيع.
              </p>
            </div>

            <nav aria-labelledby="footer-nav-title">
              <h2 id="footer-nav-title" className="text-xs font-medium tracking-[0.2em] text-lab-gold">
                روابط سريعة
              </h2>
              <ul className="mt-5 space-y-3 text-sm">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-lab-sand transition-colors duration-300 hover:text-lab-goldlight"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="text-xs font-medium tracking-[0.2em] text-lab-gold">التواصل</h2>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <a
                    href={`tel:${PHONE_TEL}`}
                    aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
                    className="inline-flex items-center gap-2 text-lab-sand transition-colors duration-300 hover:text-lab-goldlight"
                  >
                    <Phone size={15} weight="fill" aria-hidden />
                    <span>اتصل بنا</span>
                    <span dir="ltr">{PHONE_DISPLAY}</span>
                  </a>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-6 text-lab-sand/80">
                الطلبات والاستفسارات عبر الهاتف.
              </p>
            </div>
          </div>

          <div className="mt-12 border-t border-lab-gold/10 pt-8">
            <div className="flex flex-col gap-3 text-sm text-lab-sand sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {arabicNumber(year)} {BRAND}. جميع الحقوق محفوظة.
              </p>
              <p>معمل أسنان لطلبات الأطباء والعيادات.</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center border-t border-lab-gold/10 pt-8">
            <div className="relative">
              <span aria-hidden className="dev-orb-aura" />
              <span aria-hidden className="dev-orb-orbit" />
              <a
                href={DEVELOPER_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="تواصل مع المطور — يفتح الموقع في نافذة جديدة"
                className="dev-orb"
              >
                <span aria-hidden className="dev-orb-star">
                  ✦
                </span>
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
      </footer>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل عبر واتساب"
        title="تواصل عبر واتساب"
        className="fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-lab-green text-white shadow-[0_10px_30px_rgba(18,140,74,0.35)] ring-1 ring-lab-gold/40 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(18,140,74,0.45)] sm:bottom-6 sm:left-6 sm:h-16 sm:w-16"
      >
        <span aria-hidden className="pointer-events-none absolute inset-[3px] rounded-full border border-white/15" />
        <WhatsappLogo size={28} weight="fill" aria-hidden />
      </a>
    </div>
  );
}
