import { Link, NavLink } from 'react-router-dom';
import { List, X } from '@phosphor-icons/react';
import { useState } from 'react';
import type { BusinessSettings } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { useAdmin } from '@/admin/AdminContext';
import { useDm } from '@/hooks/useDm';
import { SendMessageButton } from '@/components/SendMessageButton';



type NavItem = { id: string; label: string; labelAr?: string | null; href: string; order: number; visible: boolean };

export function SiteHeader({ settings, navigation }: { settings?: BusinessSettings | null; navigation: NavItem[] }) {
  const { t, localized } = useLang(); const { user } = useAdmin(); const { unreadCount } = useDm(user);
  const [open, setOpen] = useState(false);
  const name = settings?.name ?? '1D | ONE DENTAL LAB';
  const logo = settings?.logoMedia?.url;
  const items = navigation.length ? navigation : [
    { id: 'services', label: t('services'), href: '/services', order: 10, visible: true },
    { id: 'pricing', label: t('pricing'), href: '/pricing', order: 20, visible: true },
    { id: 'offers', label: t('offers'), href: '/offers', order: 30, visible: true },
    { id: 'portfolio', label: t('portfolio'), href: '/portfolio', order: 40, visible: true },
    { id: 'testimonials', label: t('testimonials'), href: '/testimonials', order: 50, visible: true },
    { id: 'interviews', label: t('interviews'), href: '/interviews', order: 60, visible: true },
    { id: 'about', label: t('about'), href: '/about', order: 70, visible: true },
    { id: 'contact', label: t('contact'), href: '/contact', order: 80, visible: true },
  ];
  return (
    <header className="sticky top-4 z-50 mx-auto max-w-7xl px-4">
      <div className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/80 px-4 py-3 shadow-soft backdrop-blur-md">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          {logo ? <img src={logo} alt={name} className="h-9 w-9 rounded-lg object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-midnight text-sm font-semibold text-white">1D</span>}
          <span className="text-sm font-semibold tracking-tight">{name}</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('about')}>
          {items.filter((i) => i.visible).map((i) => (
            <NavLink key={i.id} to={i.href} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-ink/5 text-midnight' : 'text-slate hover:bg-ink/5 hover:text-midnight'}`}>
              {localized(i.label, i.labelAr)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/dm" className="relative rounded-lg px-3 py-2 text-sm font-medium text-slate hover:bg-ink/5 hover:text-midnight" aria-label="الرسائل الخاصة">الرسائل{unreadCount ? <span className="ms-1 rounded-full bg-accent px-1.5 py-0.5 text-xs text-white">{unreadCount}</span> : null}</Link>
          <div className="hidden lg:block"><SendMessageButton className="btn btn-accent px-3 py-2 text-sm" /></div>
          <Link to="/contact" className="btn btn-accent hidden px-3 py-2 text-sm lg:inline-flex">{t('contactCta')}</Link>
          <button className="btn btn-secondary px-3 py-2 lg:hidden" aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={18} aria-hidden /> : <List size={18} aria-hidden />}</button>
        </div>
      </div>
      {open ? (
        <div className="mt-2 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-ink/10 bg-white/95 p-3 shadow-premium backdrop-blur-md lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="القائمة المحمولة">
            {items.filter((i) => i.visible).map((i, idx) => <NavLink key={i.id} to={i.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-midnight hover:bg-ink/5" style={{ transitionDelay: `${idx * 60}ms` }}>{localized(i.label, i.labelAr)}</NavLink>)}
            <Link to="/dm" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-midnight hover:bg-ink/5">الرسائل{unreadCount ? ` (${unreadCount})` : ''}</Link>
            <div className="mt-2" onClick={() => setOpen(false)}><SendMessageButton basePath="/dm" className="btn btn-accent w-full px-3 py-3 text-sm" /></div>
            <Link to="/contact" onClick={() => setOpen(false)} className="btn btn-secondary mt-2 px-3 py-3 text-sm">{t('contactCta')}</Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
