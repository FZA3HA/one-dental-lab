import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, setCsrf } from '@/lib/api';
import { useAdmin } from './AdminContext';

export function AdminLogin() {
  const { user, refresh } = useAdmin();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/admin'} replace />;
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { const res = await api<{ csrfToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(form) }); setCsrf(res.csrfToken); await refresh(); }
    catch { setError('اسم المستخدم أو كلمة المرور غير صحيحة.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-midnight px-6 py-10">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5 p-6 sm:p-8" noValidate>
        <div><p className="text-xs font-semibold tracking-wide text-accent">1D | ONE DENTAL LAB</p><h1 className="mt-2 text-2xl font-semibold">تسجيل الدخول إلى الإدارة</h1><p className="mt-1 text-sm text-slate">اسم المستخدم وكلمة المرور. لا يوجد تسجيل عام.</p></div>
        <label className="block"><span className="text-sm font-medium">اسم المستخدم</span><input className="input mt-1" autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
        <label className="block"><span className="text-sm font-medium">كلمة المرور</span><input className="input mt-1" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        {error ? <p role="alert" className="text-sm text-accent">{error}</p> : null}
        <button className="btn btn-primary w-full px-3 py-3" disabled={busy}>{busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}</button>
      </form>
    </div>
  );
}
