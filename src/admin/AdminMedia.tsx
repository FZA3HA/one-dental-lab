import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type Media = { id: string; kind: string; url: string; thumbnailUrl?: string | null; originalFilename: string; filename: string; mimeType: string; size: number; alt?: string | null; caption?: string | null };

export function AdminMedia() {
  const [items, setItems] = useState<Media[]>([]); const [file, setFile] = useState<File | null>(null); const [alt, setAlt] = useState(''); const [search, setSearch] = useState(''); const [kind, setKind] = useState(''); const [error, setError] = useState('');
  async function load() { try { const r = await api<{ items: Media[] }>(`/admin/resources/media?pageSize=100&search=${encodeURIComponent(search)}${kind ? `&kind=${kind}` : ''}`); setItems(r.items); } catch { setError('تعذر تحميل الوسائط.'); } }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  async function upload(e: React.FormEvent) { e.preventDefault(); if (!file) return; setError(''); const fd = new FormData(); fd.append('file', file); fd.append('alt', alt); try { await api('/admin/media', { method: 'POST', body: fd }); setFile(null); setAlt(''); await load(); } catch { setError('تعذر رفع الملف. تحقق من النوع والحجم.'); } }
  async function remove(id: string) { if (!confirm('حذف الوسيط؟ لا يمكن الحذف إذا كان مستخدمًا.')) return; try { await api(`/admin/media/${id}`, { method: 'DELETE' }); await load(); } catch { setError('تعذر حذف الوسيط.'); } }
  async function updateAlt(id: string, value: string) { try { await api(`/admin/media/${id}`, { method: 'PATCH', body: JSON.stringify({ alt: value }) }); await load(); } catch { setError('تعذر تحديث النص البديل.'); } }
  return <div>
    <div className="mb-6"><h1 className="text-2xl font-semibold">مكتبة الوسائط</h1><p className="mt-1 text-sm text-slate">صور، فيديو، ملفات. تحقق من الأمان، أسماء آمنة، بيانات وصفية، نص بديل، ومستخدمات الملف.</p></div>
    {error ? <p role="alert" className="mb-4 text-sm text-accent">{error}</p> : null}
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div>
        <div className="mb-4 flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="بحث" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn btn-secondary px-3 py-2" onClick={load}>بحث</button><select className="input max-w-xs" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">كل الأنواع</option><option value="IMAGE">صور</option><option value="VIDEO">فيديو</option><option value="FILE">ملفات</option></select></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.length === 0 ? <p className="text-sm text-slate">لا توجد وسائط بعد.</p> : items.map((m) => <div key={m.id} className="card overflow-hidden"><div className="aspect-video bg-ink/5">{m.kind === 'IMAGE' ? <img src={m.thumbnailUrl ?? m.url} alt={m.alt ?? m.originalFilename} className="h-full w-full object-cover" /> : m.kind === 'VIDEO' ? <video src={m.url} className="h-full w-full object-cover" /> : null}</div><div className="space-y-2 p-3 text-xs"><p className="truncate font-medium">{m.originalFilename}</p><p className="text-slate">{m.mimeType} · {Math.round(m.size / 1024)} كيلوبايت</p><label className="block"><span className="text-slate">النص البديل</span><input className="input mt-1" defaultValue={m.alt ?? ''} onBlur={(e) => void updateAlt(m.id, e.target.value)} /></label><button className="btn btn-secondary px-3 py-2" onClick={() => void remove(m.id)}>حذف</button></div></div>)}</div>
      </div>
      <form onSubmit={(e) => void upload(e)} className="card space-y-3 p-5" noValidate><h2 className="text-lg font-semibold">رفع</h2><input type="file" accept="image/*,video/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /><label className="block"><span className="text-sm font-medium">النص البديل</span><input className="input mt-1" value={alt} onChange={(e) => setAlt(e.target.value)} /></label><button className="btn btn-primary px-3 py-2" disabled={!file}>رفع</button><p className="text-xs text-slate">أنواع آمنة فقط. الحد الأقصى يفرضه الخادم. لا توجد إضافات خطرة.</p></form>
    </div>
  </div>;
}
