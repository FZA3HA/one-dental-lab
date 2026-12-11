import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { BusinessSettings } from '@/lib/types';

export function AdminSettings({ kind = 'settings' }: { kind?: 'settings' | 'business' | 'system' }) {
  const [data, setData] = useState<Partial<BusinessSettings>>({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { api<BusinessSettings>('/admin/settings').then(setData).catch(() => setData({ name: '1D | ONE DENTAL LAB', phone: [], social: {}, workingHours: {}, commentSettings: {}, homepageConfig: {} })); }, []);
  const social = (data.social ?? {}) as Record<string, string>;
  function setSocial(key: string, value: string) { setData({ ...data, social: { ...social, [key]: value } }); }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setError(''); setSaved(false); if (!(data.name ?? '').trim()) { setError('اسم المعمل مطلوب.'); return; }
    try { await api('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }); setSaved(true); } catch { setError('تعذر حفظ الإعدادات.'); }
  }
  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <div><h1 className="text-2xl font-semibold">{kind === 'system' ? 'إعدادات النظام' : kind === 'business' ? 'ملف المعمل' : 'إعدادات الموقع'}</h1><p className="mt-1 text-sm text-slate">كل البيانات القابلة للتعديل محفوظة في قاعدة البيانات. لا حاجة لتعديل الكود.</p></div>
      {error ? <p role="alert" className="text-sm text-accent">{error}</p> : null}
      <div className="card grid gap-4 p-4 md:grid-cols-2 md:p-6">
        <Field label="اسم المعمل" value={data.name ?? ''} onChange={(v) => setData({ ...data, name: v })} required />
        <MediaSelect label="الشعار" value={data.logoMediaId ?? ''} onChange={(v) => setData({ ...data, logoMediaId: v || null })} />
        <MediaSelect label="صورة الحساب" value={data.ogImageMediaId ?? ''} onChange={(v) => setData({ ...data, ogImageMediaId: v || null })} />
        <Field label="الاسم القانوني" value={data.legalName ?? ''} onChange={(v) => setData({ ...data, legalName: v || null })} />
        <Field label="أرقام الهاتف" value={(data.phone ?? []).join('، ')} onChange={(v) => setData({ ...data, phone: v.split(/[,،]/).map((s) => s.trim()).filter(Boolean) })} />
        <Field label="واتساب" value={data.whatsapp ?? ''} onChange={(v) => setData({ ...data, whatsapp: v || null })} />
        <Field label="البريد الإلكتروني" value={data.email ?? ''} onChange={(v) => setData({ ...data, email: v || null })} />
        <Field label="العنوان" value={data.address ?? ''} onChange={(v) => setData({ ...data, address: v || null })} />
        <Field label="العنوان بالعربي" value={data.addressAr ?? ''} onChange={(v) => setData({ ...data, addressAr: v || null })} />
        <Field label="رابط خرائط جوجل" value={data.mapsLink ?? ''} onChange={(v) => setData({ ...data, mapsLink: v || null })} />
        <Field label="دعوة التواصل" value={data.contactCta ?? ''} onChange={(v) => setData({ ...data, contactCta: v || null })} />
        <Field label="فيسبوك" value={social.facebook ?? ''} onChange={(v) => setSocial('facebook', v)} />
        <Field label="انستغرام" value={social.instagram ?? ''} onChange={(v) => setSocial('instagram', v)} />
        <Field label="لينكدإن" value={social.linkedin ?? ''} onChange={(v) => setSocial('linkedin', v)} />
        <Field label="دعوة التواصل بالعربي" value={data.contactCtaAr ?? ''} onChange={(v) => setData({ ...data, contactCtaAr: v || null })} />
        <Field label="اللغة الافتراضية" value={data.defaultLanguage ?? 'ar'} onChange={(v) => setData({ ...data, defaultLanguage: v })} />
        <Field label="اتجاه الصفحة" value={data.direction ?? 'rtl'} onChange={(v) => setData({ ...data, direction: v })} />
        <Field label="العملة" value={data.currency ?? 'USD'} onChange={(v) => setData({ ...data, currency: v })} />
        <Field label="المنطقة الزمنية" value={data.timezone ?? 'UTC'} onChange={(v) => setData({ ...data, timezone: v })} />
        <Field label="عنوان محركات البحث" value={data.seoTitle ?? ''} onChange={(v) => setData({ ...data, seoTitle: v || null })} />
        <Field label="وصف محركات البحث" value={data.seoDescription ?? ''} onChange={(v) => setData({ ...data, seoDescription: v || null })} />
        <Field label="الرابط الأساسي" value={data.canonicalUrl ?? ''} onChange={(v) => setData({ ...data, canonicalUrl: v || null })} />
        <Field label="إعدادات الزحف" value={data.robots ?? 'index,follow'} onChange={(v) => setData({ ...data, robots: v })} />
      </div>
      <div className="card p-4 md:p-6"><h2 className="text-lg font-semibold">نبذة المعمل</h2><div className="mt-4 grid gap-4"><TextArea label="مقدمة المعمل" value={data.businessIntro ?? ''} onChange={(v) => setData({ ...data, businessIntro: v || null })} /><TextArea label="مقدمة المعمل بالعربي" value={data.businessIntroAr ?? ''} onChange={(v) => setData({ ...data, businessIntroAr: v || null })} /><TextArea label="النبذة" value={data.biography ?? ''} onChange={(v) => setData({ ...data, biography: v || null })} /><TextArea label="النبذة بالعربي" value={data.biographyAr ?? ''} onChange={(v) => setData({ ...data, biographyAr: v || null })} /><TextArea label="الرسالة" value={data.mission ?? ''} onChange={(v) => setData({ ...data, mission: v || null })} /><TextArea label="محتوى التذييل" value={data.footerContent ?? ''} onChange={(v) => setData({ ...data, footerContent: v || null })} /></div></div>
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary px-3 py-2">حفظ</button>{saved ? <span className="self-center text-sm text-accent">تم الحفظ.</span> : null}</div>
    </form>
  );
}

function MediaSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) { const [items, setItems] = useState<{ id: string; kind: string; originalFilename: string; url?: string; thumbnailUrl?: string | null }[]>([]); useEffect(() => { api<{ items: { id: string; kind: string; originalFilename: string; url?: string; thumbnailUrl?: string | null }[] }>('/admin/resources/media?pageSize=100').then((r) => setItems(r.items.filter((m) => m.kind === 'IMAGE'))).catch(() => setItems([])); }, []); return <label className="block"><span className="text-sm font-medium">{label}</span><select className="input mt-1" value={value} onChange={(e) => onChange(e.target.value)}><option value="">بدون</option>{items.map((m) => <option key={m.id} value={m.id}>{m.originalFilename}</option>)}</select></label>; }
function Field({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) { return <label className="block"><span className="text-sm font-medium">{label}{required ? ' *' : ''}</span><input className="input mt-1" value={value} onChange={(e) => onChange(e.target.value)} required={required} /></label>; }
function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) { return <label className="block"><span className="text-sm font-medium">{label}</span><textarea className="input mt-1 min-h-24" value={value} onChange={(e) => onChange(e.target.value)} /></label>; }
