import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { at } from './i18n';

type Perm = { key: string; name: string; group: string; description: string };

export function AdminPermissions() {
  const [permissions, setPermissions] = useState<Perm[]>([]);
  useEffect(() => { api<Perm[]>('/admin/permissions').then(setPermissions).catch(() => setPermissions([])); }, []);
  return <div><h1 className="text-2xl font-semibold">الصلاحيات</h1><p className="mt-1 text-sm text-slate">قائمة صلاحيات قابلة للتوسع. المالك يمنح الصلاحيات للأفراد. الخادم يفرض كل عملية تحقق.</p><div className="card mt-6 overflow-hidden"><table className="w-full text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3 text-right">الاسم</th><th className="px-4 py-3 text-right">الفئة</th></tr></thead><tbody>{permissions.map((p) => <tr key={p.key} className="border-t border-ink/10"><td className="px-4 py-3">{at(p.name)}</td><td className="px-4 py-3">{at(p.group)}</td></tr>)}</tbody></table></div></div>;
}
