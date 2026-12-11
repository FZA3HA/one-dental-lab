import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAdmin } from './AdminContext';
import { SignOut, List, X, SquaresFour } from '@phosphor-icons/react';
import { useState } from 'react';
import { Seo } from '@/components/Seo';

const nav = [
  { to: '/admin', label: 'نظرة عامة', perm: 'view_dashboard', end: true },
  { to: '/admin/settings', label: 'إعدادات الموقع', perm: 'view_business_settings' },
  { to: '/admin/business', label: 'ملف المعمل', perm: 'edit_business_biography' },
  { to: '/admin/manager', label: 'الملف العام', perm: 'edit_business_biography' },
  { to: '/admin/services', label: 'الخدمات', perm: 'manage_services' },
  { to: '/admin/offers', label: 'العروض', perm: 'manage_offers' },
  { to: '/admin/portfolio', label: 'أعمالنا', perm: 'manage_portfolio' },
  { to: '/admin/dm', label: 'الرسائل الخاصة', perm: 'manage_messages' },
  { to: '/admin/media', label: 'مكتبة الوسائط', perm: 'manage_media_library' },
  { to: '/admin/testimonials', label: 'آراء الأطباء', perm: 'manage_testimonials' },
  { to: '/admin/interviews', label: 'المقابلات', perm: 'manage_interviews' },
  { to: '/admin/articles', label: 'المقالات', perm: 'manage_articles' },
  { to: '/admin/comments', label: 'التعليقات', perm: 'manage_comments' },
  { to: '/admin/inquiries', label: 'الاستفسارات', perm: 'view_inquiries' },
  { to: '/admin/pages', label: 'الصفحات', perm: 'manage_articles' },
  { to: '/admin/employees', label: 'الموظفون', perm: '__owner', ownerOnly: true },
  { to: '/admin/accountants', label: 'المحاسبون', perm: '__owner', ownerOnly: true },
  { to: '/admin/permissions', label: 'الصلاحيات', perm: '__owner', ownerOnly: true },
  { to: '/admin/finance', label: 'الإدارة المالية', perm: 'view_financial_dashboard' },
  { to: '/admin/audit', label: 'سجل التدقيق', perm: '__owner', ownerOnly: true },
  { to: '/admin/system', label: 'إعدادات النظام', perm: 'view_business_settings' },
];

export function AdminLayout() {
  const { user, logout } = useAdmin();
  const [open, setOpen] = useState(false);
  const items = nav.filter((n) => n.ownerOnly ? user?.role === 'OWNER' : user?.role === 'OWNER' || (user?.permissions.includes(n.perm) ?? false));
  return (
    <div className="min-h-screen bg-offwhite"><Seo title="إدارة 1D | ONE DENTAL LAB" noindex />
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/10 bg-white px-4 py-3 lg:hidden"><Link to="/admin" className="min-w-0 truncate font-semibold" onClick={() => setOpen(false)}>إدارة 1D | ONE DENTAL LAB</Link><button className="btn btn-secondary shrink-0 px-3 py-2" aria-label="القائمة" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={18} aria-hidden /> : <List size={18} aria-hidden />}</button></div>
      <div className="flex">
        {open ? <button type="button" className="fixed inset-0 z-20 bg-midnight/30 lg:hidden" aria-label="إغلاق القائمة" onClick={() => setOpen(false)} /> : null}
        <aside className={`fixed inset-y-0 left-0 z-30 w-72 shrink-0 border-r border-ink/10 bg-white p-4 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <Link to="/" className="mb-6 flex items-center gap-2 text-sm font-semibold"><SquaresFour size={18} aria-hidden />1D | ONE DENTAL LAB</Link>
          <nav className="space-y-1" aria-label="إدارة">
            {items.map((n) => <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-ink/5 text-midnight' : 'text-slate hover:bg-ink/5 hover:text-midnight'}`}>{n.label}</NavLink>)}
          </nav>
          <button className="btn btn-secondary mt-6 w-full justify-start px-3 py-2 text-sm" onClick={logout}><SignOut size={16} aria-hidden />تسجيل الخروج</button>
        </aside>
        <main className="min-w-0 flex-1 p-4 lg:p-6"><div className="mx-auto max-w-7xl"><Outlet /></div></main>
      </div>
    </div>
  );
}
