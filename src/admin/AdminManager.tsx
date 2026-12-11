import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { ManagerProfile } from '@/lib/types';

export function AdminManager() {
  const [data, setData] = useState<Partial<ManagerProfile>>({ name: '' }); const [saved, setSaved] = useState(false); const [error, setError] = useState('');
  useEffect(() => { api<ManagerProfile>('/admin/manager').then(setData).catch(() => undefined); }, []);
  async function save(e: React.FormEvent) { e.preventDefault(); try { await api('/admin/manager', { method: 'PUT', body: JSON.stringify(data) }); setSaved(true); } catch { setError('تعذر حفظ الملف.'); } }
  return <form onSubmit={save} className="space-y-6" noValidate>
    <div><h1 className="text-2xl font-semibold">الملف العام</h1><p className="mt-1 text-sm text-slate">حساب منفصل عن المسؤول الخاص. يظهر هذا الملف فقط في الصفحة العامة، ولا يتم عرض حسابات الموظفين.</p></div>
    {error ? <p role="alert" className="text-sm text-accent">{error}</p> : null}
    <div className="card grid gap-4 p-4 md:grid-cols-2 md:p-6">
      <label className="block"><span className="text-sm font-medium">اسم المسؤول</span><input className="input mt-1" value={data.name ?? ''} onChange={(e) => setData({ ...data, name: e.target.value })} /></label>
      <label className="block"><span className="text-sm font-medium">الاسم بالعربي</span><input className="input mt-1" value={data.nameAr ?? ''} onChange={(e) => setData({ ...data, nameAr: e.target.value || null })} /></label>
      <label className="block"><span className="text-sm font-medium">اللقب المهني</span><input className="input mt-1" value={data.professionalTitle ?? ''} onChange={(e) => setData({ ...data, professionalTitle: e.target.value || null })} /></label>
      <label className="block"><span className="text-sm font-medium">اللقب المهني بالعربي</span><input className="input mt-1" value={data.professionalTitleAr ?? ''} onChange={(e) => setData({ ...data, professionalTitleAr: e.target.value || null })} /></label>
      <label className="block"><span className="text-sm font-medium">تواصل عام</span><input className="input mt-1" value={data.publicContact ?? ''} onChange={(e) => setData({ ...data, publicContact: e.target.value || null })} /></label>
      <label className="block md:col-span-2"><span className="text-sm font-medium">النبذة</span><textarea className="input mt-1 min-h-28" value={data.biography ?? ''} onChange={(e) => setData({ ...data, biography: e.target.value || null })} /></label>
      <label className="block md:col-span-2"><span className="text-sm font-medium">النبذة بالعربي</span><textarea className="input mt-1 min-h-28" value={data.biographyAr ?? ''} onChange={(e) => setData({ ...data, biographyAr: e.target.value || null })} /></label>
    </div>
    <button className="btn btn-primary px-3 py-2">حفظ</button>{saved ? <span className="ms-3 text-sm text-accent">تم الحفظ.</span> : null}
  </form>;
}
