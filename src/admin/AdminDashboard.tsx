import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAdmin } from './AdminContext';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { at } from './i18n';

type Dashboard = { counts: Record<string, number>; recentInquiries: { id: string; name: string; createdAt: string }[]; recentAudit: { id: string; action: string; entityType: string; createdAt: string }[]; financial: { invoices: number; paymentsTotal: string; expensesTotal: string } | null };

export function AdminDashboard() {
  const { user } = useAdmin();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api<Dashboard>('/admin/dashboard').then(setData).catch(() => setError('تعذر تحميل لوحة التحكم.')); }, []);
  const counts = data?.counts ?? {};
  const cards = [
    ['الخدمات المنشورة', counts.services], ['العروض النشطة', counts.activeOffers], ['العروض المنتهية', counts.expiredOffers], ['أعمال منشورة', counts.portfolio], ['إجمالي آراء الأطباء', counts.testimonials], ['المقابلات المنشورة', counts.interviews], ['تعليقات بانتظار المراجعة', counts.pendingComments], ['الاستفسارات الأخيرة', data?.recentInquiries.length ?? 0],
  ] as const;
  return (
    <div>
      <div className="mb-6"><p className="text-xs font-semibold tracking-wide text-accent">{at(user?.role ?? '')}</p><h1 className="mt-1 text-2xl font-semibold">نظرة عامة</h1></div>
      {error ? <p role="alert" className="mb-4 text-sm text-accent">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data ? cards.map(([label, value]) => <div key={label} className="card p-5"><p className="text-sm text-slate">{label}</p><p className="mt-2 text-3xl font-semibold">{String(value ?? 0)}</p></div>) : [0,1,2,3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      {data?.financial ? <div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="card p-5"><p className="text-sm text-slate">الفواتير</p><p className="mt-2 text-2xl font-semibold">{data.financial.invoices}</p></div><div className="card p-5"><p className="text-sm text-slate">إجمالي المدفوعات</p><p className="mt-2 text-2xl font-semibold">{data.financial.paymentsTotal}</p></div><div className="card p-5"><p className="text-sm text-slate">إجمالي المصروفات</p><p className="mt-2 text-2xl font-semibold">{data.financial.expensesTotal}</p></div></div> : null}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-5"><h2 className="text-lg font-semibold">الاستفسارات الأخيرة</h2>{data?.recentInquiries.length ? <ul className="mt-3 space-y-2 text-sm">{data.recentInquiries.map((i) => <li key={i.id} className="border-b border-ink/10 pb-2">{i.name}</li>)}</ul> : <EmptyState title="لا توجد استفسارات بعد." />}</div>
        <div className="card p-5"><h2 className="text-lg font-semibold">الإجراءات الإدارية الأخيرة</h2>{data?.recentAudit.length ? <ul className="mt-3 space-y-2 text-sm">{data.recentAudit.map((a) => <li key={a.id} className="border-b border-ink/10 pb-2"><span className="font-medium">{at(a.action)}</span> <span className="text-slate">{at(a.entityType)}</span></li>)}</ul> : <EmptyState title="لا يوجد نشاط بعد." />}</div>
      </div>
    </div>
  );
}
