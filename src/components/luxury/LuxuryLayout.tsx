import {
  useEffect,
  useRef,
  useState,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  House,
  Info,
  ListChecks,
  Phone,
  Tooth,
  WhatsappLogo,
} from '@phosphor-icons/react';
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
const SWIPE_THRESHOLD = 72;

const NAV_ICONS = [House, Tooth, ListChecks, Info, Phone] as const;

type FlipDirection = 'next' | 'prev';

export function LuxuryLayout() {
  const [flip, setFlip] = useState<FlipDirection>('next');
  const [headerVisible, setHeaderVisible] = useState(true);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const lastScroll = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = NAV_ITEMS.findIndex((item) =>
    item.to === '/'
      ? location.pathname === '/'
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  useEffect(() => {
    applyDir('ar');
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setHeaderVisible(true);
    lastScroll.current = 0;
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;

      if (y < 40) {
        setHeaderVisible(true);
      } else if (y > lastScroll.current + 8) {
        setHeaderVisible(false);
      } else if (y < lastScroll.current - 8) {
        setHeaderVisible(true);
      }

      lastScroll.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const flipTo = (index: number) => {
    if (index < 0 || index >= NAV_ITEMS.length) return;
    setFlip(index >= currentIndex ? 'next' : 'prev');
    navigate(NAV_ITEMS[index].to);
  };

  const handleNavClick = (to: string) => {
    const index = NAV_ITEMS.findIndex((item) => item.to === to);
    setFlip(index >= currentIndex ? 'next' : 'prev');
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      swipeStart.current = null;
      return;
    }

    const target = event.target as Element | null;
    if (
      target?.closest(
        'a, button, input, textarea, select, video, iframe, [data-no-swipe]',
      )
    ) {
      swipeStart.current = null;
      return;
    }

    const touch = event.touches[0];
    swipeStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;

    if (!start || currentIndex < 0 || !event.changedTouches.length) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy) * 1.6) return;

    flipTo(currentIndex + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="app-shell min-h-screen bg-lab-night text-lab-cream"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        swipeStart.current = null;
      }}
    >
      <a href="#main" className="skip-link">
        تخطى إلى المحتوى
      </a>

      <header
        className={`site-header fixed inset-x-0 top-0 z-40 ${
          headerVisible ? 'is-visible' : 'is-hidden'
        }`}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5 sm:h-20">
          <Link
            to="/"
            className="flex min-w-0 items-center"
            aria-label={`${BRAND} — الصفحة الرئيسية`}
          >
            <img
              src={logoImage}
              alt={BRAND}
              className="h-12 w-auto shrink-0 object-contain sm:h-14"
            />
          </Link>

          <a
            href={`tel:${PHONE_TEL}`}
            aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
            className="inline-flex items-center gap-2 border border-lab-gold/30 px-3 py-2.5 text-sm font-medium text-lab-cream transition-colors duration-300 hover:border-lab-gold hover:bg-lab-gold hover:text-lab-night sm:px-4"
          >
            <Phone size={15} weight="fill" aria-hidden />
            <span>اتصل بنا</span>
          </a>
        </div>
      </header>

      <div aria-hidden className="h-[4.5rem] sm:h-20" />

      <main id="main">
        <div key={location.pathname} className="route-flip" data-flip={flip}>
          <Outlet />
        </div>
      </main>

      <footer className="relative overflow-hidden border-t border-lab-gold/20 bg-lab-coal">
        <div className="mx-auto max-w-6xl px-5 pb-32 pt-14">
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
                      onClick={() => handleNavClick(item.to)}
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
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-6 bg-lab-gold/30" />
              <p className="text-[0.62rem] tracking-[0.22em] text-lab-sand/60">
                <span dir="ltr">Created by FZA3HA</span>
              </p>
              <span aria-hidden className="h-px w-6 bg-lab-gold/30" />
            </div>

            <div className="relative mt-3.5">
              <span aria-hidden className="dev-orb-aura" />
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
              </a>            </div>
          </div>
        </div>
      </footer>

      <nav aria-label="التنقل السفلي" className="mobile-dock">
        <div className="mobile-dock-inner">
          {NAV_ITEMS.map((item, index) => {
            const Icon = NAV_ICONS[index];
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => handleNavClick(item.to)}
                className={({ isActive }) =>
                  `mobile-dock-item ${isActive ? 'is-active' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={19}
                      weight={isActive ? 'fill' : 'regular'}
                      aria-hidden
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل عبر واتساب"
        title="تواصل عبر واتساب"
        className="fixed bottom-[6.4rem] left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-lab-green text-white shadow-[0_10px_30px_rgba(18,140,74,0.35)] ring-1 ring-lab-gold/40 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(18,140,74,0.45)] sm:left-6 sm:h-16 sm:w-16"
      >
        <span aria-hidden className="pointer-events-none absolute inset-[3px] rounded-full border border-white/15" />
        <WhatsappLogo size={28} weight="fill" aria-hidden />
      </a>
    </div>
  );
}
