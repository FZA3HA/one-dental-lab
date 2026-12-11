import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { at } from './i18n';

type Audit = { id: string; action: string; entityType: string; entityId?: string | null; createdAt: string; user?: { username: string; displayName: string; role: string } | null; metadata: unknown };

export function AdminAudit() {
  const [items, setItems] = useState<Audit[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  useEffect(() => { api<{ items: Audit[]; totalPages: number }>(`/admin/audit?page=${page}&pageSize=50`).then((r) => { setItems(r.items); setTotalPages(r.totalPages); }).catch(() => undefined); }, [page]);
  return <div><h1 className="text-2xl font-semibold">سجل التدقيق</h1><p className="mt-1 text-sm text-slate">محمي من التعديل والحذف. لا يتم تسجيل كلمات المرور أو رموز الجلسات.</p><div className="card mt-6 overflow-hidden"><table className="w-full text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3 text-right">الإجراء</th><th className="px-4 py-3 text-right">العنصر</th><th className="px-4 py-3 text-right">المستخدم</th><th className="px-4 py-3 text-right">الوقت</th></tr></thead><tbody>{items.length === 0 ? <tr><td colSpan={4} className="px-4 py-8 text-center text-slate">لا يوجد نشاط بعد.</td></tr> : items.map((a) => <tr key={a.id} className="border-t border-ink/10"><td className="px-4 py-3 font-medium">{at(a.action)}</td><td className="px-4 py-3">{at(a.entityType)}</td><td className="px-4 py-3">{a.user?.username ?? '—'}</td><td className="px-4 py-3">{new Date(a.createdAt).toLocaleString('ar')}</td></tr>)}</tbody></table></div><div className="mt-4 flex justify-end gap-2"><button className="btn btn-secondary px-3 py-2" disabled={page <= 1} onClick={() => setPage(page - 1)}>السابق</button><button className="btn btn-secondary px-3 py-2" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>التالي</button></div></div>;
}
