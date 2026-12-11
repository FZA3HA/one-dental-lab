import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { at } from './i18n';

type Perm = { key: string; name: string; group: string };
type AdminUser = { id: string; username: string; displayName: string; role: string; status: string; permissions: string[]; createdAt: string; lastLoginAt?: string | null };

export function AdminUsers({ role }: { role: 'EMPLOYEE' | 'ACCOUNTANT' }) {
  const [users, setUsers] = useState<AdminUser[]>([]); const [permissions, setPermissions] = useState<Perm[]>([]); const [form, setForm] = useState({ username: '', displayName: '', password: '', permissions: [] as string[] }); const [error, setError] = useState('');
  async function load() { try { const [u, p] = await Promise.all([api<AdminUser[]>('/admin/users'), api<Perm[]>('/admin/permissions')]); setUsers(u.filter((x) => x.role === role)); setPermissions(p); } catch { setError('تعذر تحميل الحسابات.'); } }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  async function create(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!form.username.trim() || !form.displayName.trim() || form.password.length < 12) { setError('أكمل البيانات. كلمة المرور 12 حرفًا على الأقل.'); return; }
    try { await api('/admin/users', { method: 'POST', body: JSON.stringify({ ...form, role }) }); setForm({ username: '', displayName: '', password: '', permissions: [] }); await load(); } catch { setError('تعذر إنشاء الحساب.'); }
  }
  async function resetPassword(user: AdminUser) { const password = prompt('كلمة مرور جديدة (12 حرفًا على الأقل)'); if (!password) return; try { await api(`/admin/users/${user.id}/reset-password`, { method: 'POST', body: JSON.stringify({ password }) }); } catch { setError('تعذر إعادة تعيين كلمة المرور.'); } }
  async function setStatus(user: AdminUser, status: string) { try { await api(`/admin/users/${user.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); } catch { setError('تعذر تحديث حالة الحساب.'); } }
  async function remove(user: AdminUser) { if (!confirm(`حذف ${user.username}؟ سجلات التدقيق ستبقى.`)) return; try { await api(`/admin/users/${user.id}`, { method: 'DELETE' }); await load(); } catch { setError('تعذر حذف الحساب.'); } }
  async function togglePerm(user: AdminUser, key: string, granted: boolean) { try { const map = new Map(permissions.map((p) => [p.key, user.permissions.includes(p.key)])); map.set(key, granted); await api(`/admin/users/${user.id}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions: Array.from(map, ([key, granted]) => ({ key, granted })) }) }); await load(); } catch { setError('تعذر تحديث الصلاحيات.'); } }
  const limit = role === 'EMPLOYEE' ? 5 : 2;
  return <div>
    <div className="mb-6"><h1 className="text-2xl font-semibold">{role === 'EMPLOYEE' ? 'الموظفون' : 'المحاسبون'}</h1><p className="mt-1 text-sm text-slate">{users.length} من {limit} حسابات. تفعيل صلاحيات دقيقة في الخادم. لا يوجد تسجيل عام.</p></div>
    {error ? <p role="alert" className="mb-4 text-sm text-accent">{error}</p> : null}
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div className="card overflow-hidden"><table className="w-full text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3 text-right">المستخدم</th><th className="px-4 py-3 text-right">الحالة</th><th className="px-4 py-3"></th></tr></thead><tbody>{users.length === 0 ? <tr><td colSpan={3} className="px-4 py-8 text-center text-slate">لا توجد حسابات بعد.</td></tr> : users.map((u) => <tr key={u.id} className="border-t border-ink/10"><td className="px-4 py-3"><div className="font-medium">{u.displayName}</div><div className="text-xs text-slate">{u.username}</div></td><td className="px-4 py-3">{at(u.status)}</td><td className="px-4 py-3"><div className="flex flex-wrap justify-end gap-2"><button className="btn btn-secondary px-3 py-2" onClick={() => void resetPassword(u)}>إعادة تعيين</button><button className="btn btn-secondary px-3 py-2" onClick={() => void setStatus(u, u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}>{u.status === 'ACTIVE' ? 'إيقاف' : 'تفعيل'}</button><button className="btn btn-secondary px-3 py-2" onClick={() => void remove(u)}>حذف</button></div></td></tr>)}</tbody></table></div>
      <form onSubmit={(e) => void create(e)} className="card space-y-3 p-5" noValidate>
        <h2 className="text-lg font-semibold">إنشاء حساب</h2>
        <label className="block"><span className="text-sm font-medium">اسم المستخدم</span><input className="input mt-1" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
        <label className="block"><span className="text-sm font-medium">الاسم الظاهر</span><input className="input mt-1" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required /></label>
        <label className="block"><span className="text-sm font-medium">كلمة المرور</span><input className="input mt-1" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={12} /></label>
        <div className="max-h-64 overflow-auto rounded-xl border border-ink/10 p-3"><p className="mb-2 text-sm font-medium">الصلاحيات</p>{permissions.map((p) => <label key={p.key} className="flex items-start gap-2 py-1 text-sm"><input type="checkbox" checked={form.permissions.includes(p.key)} onChange={(e) => setForm({ ...form, permissions: e.target.checked ? [...form.permissions, p.key] : form.permissions.filter((x) => x !== p.key) })} />{at(p.name)}</label>)}</div>
        <button className="btn btn-primary px-3 py-2">إضافة</button>
      </form>
    </div>
    <div className="mt-6 card p-5"><h2 className="text-lg font-semibold">تعديل الصلاحيات للأفراد</h2><p className="mt-1 text-sm text-slate">منح أو سحب كل صلاحية فورًا دون إعطاء حساب صلاحية رفع الصلاحيات.</p><PermissionsEditor users={users} permissions={permissions} onToggle={(u, key, granted) => void togglePerm(u, key, granted)} /></div>
  </div>;
}

function PermissionsEditor({ users, permissions, onToggle }: { users: AdminUser[]; permissions: Perm[]; onToggle: (u: AdminUser, key: string, granted: boolean) => void }) {
  return <div className="mt-3 space-y-4">{users.map((u) => <div key={u.id} className="border-t border-ink/10 pt-3"><p className="font-medium">{u.username}</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{permissions.map((p) => <label key={p.key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={u.permissions.includes(p.key)} onChange={(e) => onToggle(u, p.key, e.target.checked)} />{at(p.name)}</label>)}</div></div>)}</div>;
}
