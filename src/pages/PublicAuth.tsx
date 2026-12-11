import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api, setCsrf } from '@/lib/api';
import { useAdmin } from '@/admin/AdminContext';
import { Seo } from '@/components/Seo';

export function PublicAuth({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const { user, refresh, loading } = useAdmin(); const navigate = useNavigate(); const location = useLocation(); const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || ((location.state as { from?: string } | null)?.from) || '/dm';
  const [form, setForm] = useState({ username: '', displayName: '', password: '', role: 'USER' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  if (loading) return <p className="mx-auto max-w-xl px-6 py-24 text-slate">جارٍ التحميل…</p>;
  if (user) return <Navigate to={next} replace />;
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const payload = mode === 'register' ? { username: form.username, displayName: form.displayName, password: form.password, role: form.role } : { username: form.username, password: form.password };
      const res = await api<{ csrfToken: string }>(endpoint, { method: 'POST', body: JSON.stringify(payload) }); setCsrf(res.csrfToken); await refresh(); navigate(next, { replace: true });
    } catch { setError(mode === 'register' ? 'تعذر إنشاء الحساب. اختر اسم مستخدم غير موجود وكلمة مرور من 12 حرفًا.' : 'اسم المستخدم أو كلمة المرور غير صحيحة.'); } finally { setBusy(false); }
  }
  return <div className="mx-auto max-w-md px-6 py-12"><Seo title={(mode === 'register' ? 'إنشاء حساب' : 'تسجيل الدخول') + ' - 1D | ONE DENTAL LAB'} noindex /><form onSubmit={(e) => void onSubmit(e)} className="card space-y-4 p-6 sm:p-8" noValidate><div><p className="text-xs font-semibold tracking-wide text-accent">1D | ONE DENTAL LAB</p><h1 className="mt-2 text-2xl font-semibold">{mode === 'register' ? 'إنشاء حساب' : 'تسجيل الدخول'}</h1><p className="mt-1 text-sm text-slate">{mode === 'register' ? 'حساب خاص للرسائل والتواصل مع المعمل.' : 'سجّل الدخول لفتح الرسائل الخاصة.'}</p></div><label className="block"><span className="text-sm font-medium">اسم المستخدم</span><input className="input mt-1" autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required minLength={3} maxLength={64} /></label>{mode === 'register' ? <label className="block"><span className="text-sm font-medium">الاسم الظاهر</span><input className="input mt-1" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required maxLength={120} /></label> : null}{mode === 'register' ? <label className="block"><span className="text-sm font-medium">نوع الحساب</span><select className="input mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="USER">مستخدم</option><option value="DENTIST">طبيب أسنان</option></select></label> : null}<label className="block"><span className="text-sm font-medium">كلمة المرور</span><input className="input mt-1" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={mode === 'register' ? 12 : 1} maxLength={512} /></label>{error ? <p role="alert" className="text-sm text-accent">{error}</p> : null}<button className="btn btn-primary w-full px-3 py-3" disabled={busy}>{busy ? 'جارٍ التنفيذ…' : mode === 'register' ? 'إنشاء الحساب' : 'تسجيل الدخول'}</button><p className="text-center text-sm text-slate">{mode === 'register' ? <>لديك حساب؟ <a className="text-accent" href={`/login?next=${encodeURIComponent(next)}`}>تسجيل الدخول</a></> : <>لا تملك حسابًا؟ <a className="text-accent" href={`/register?next=${encodeURIComponent(next)}`}>إنشاء حساب</a></>}</p></form></div>;
}
