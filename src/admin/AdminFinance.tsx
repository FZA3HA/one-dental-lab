import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { at } from './i18n';

type Financial = { invoiceCount: number; paidInvoices: number; paymentsTotal: string; expensesTotal: string; recentInvoices: { id: string; invoiceNumber: string; total: string; status: string }[]; recentExpenses: { id: string; description: string; amount: string }[]; note?: string };
type Invoice = { id: string; invoiceNumber: string; customerName: string; status: string; total: string; currency: string; voided: boolean };

export function AdminFinance() {
  const [summary, setSummary] = useState<Financial | null>(null); const [invoices, setInvoices] = useState<Invoice[]>([]); const [error, setError] = useState('');
  async function load() { try { const [s, i] = await Promise.all([api<Financial>('/admin/finance/dashboard'), api<{ items: Invoice[] }>('/admin/finance/invoices')]); setSummary(s); setInvoices(i.items); } catch { setError('تعذر تحميل البيانات المالية.'); } }
  useEffect(() => { void load(); }, []);
  async function voidInvoice(id: string) { const reason = prompt('سبب الإلغاء'); if (!reason) return; try { await api(`/admin/finance/invoices/${id}/void`, { method: 'POST', body: JSON.stringify({ reason }) }); await load(); } catch { setError('تعذر إلغاء الفاتورة.'); } }
  async function exportCsv() { window.location.href = '/api/admin/finance/reports/export.csv'; }
  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold">الإدارة المالية</h1><p className="mt-1 text-sm text-slate">سجلات حقيقية من قاعدة البيانات. حسابات دقيقة. عمليات إلغاء وتراجع. سجل تدقيق. لا يوجد ادعاء بمطابقة ضريبية.</p></div><button className="btn btn-secondary px-3 py-2" onClick={() => void exportCsv()}>تصدير البيانات</button></div>
    {error ? <p role="alert" className="mb-4 text-sm text-accent">{error}</p> : null}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="الفواتير" value={String(summary?.invoiceCount ?? 0)} /><Stat label="الفواتير المدفوعة" value={String(summary?.paidInvoices ?? 0)} /><Stat label="إجمالي المدفوعات" value={summary?.paymentsTotal ?? '0'} /><Stat label="إجمالي المصروفات" value={summary?.expensesTotal ?? '0'} /></div>
    <div className="card mt-6 overflow-hidden"><table className="w-full text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3 text-right">الفاتورة</th><th className="px-4 py-3 text-right">العميل</th><th className="px-4 py-3 text-right">الحالة</th><th className="px-4 py-3 text-right">الإجمالي</th><th className="px-4 py-3"></th></tr></thead><tbody>{invoices.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center text-slate">لا توجد فواتير بعد.</td></tr> : invoices.map((i) => <tr key={i.id} className="border-t border-ink/10"><td className="px-4 py-3 font-medium">{i.invoiceNumber}</td><td className="px-4 py-3">{i.customerName}</td><td className="px-4 py-3">{at(i.status)}</td><td className="px-4 py-3">{i.total} {i.currency}</td><td className="px-4 py-3"><button className="btn btn-secondary px-3 py-2" onClick={() => void voidInvoice(i.id)}>إلغاء</button></td></tr>)}</tbody></table></div>
  </div>;
}
function Stat({ label, value }: { label: string; value: string }) { return <div className="card p-5"><p className="text-sm text-slate">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
