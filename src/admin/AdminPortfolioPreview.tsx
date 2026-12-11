import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import type { MediaAsset } from '@/lib/types';

type Row = { id: string; slug: string; title: string; titleAr?: string | null; description?: string | null; descriptionAr?: string | null; coverMediaId?: string | null; videoUrl?: string | null; status: string; featured?: boolean; [k: string]: unknown };

export function AdminPortfolioPreview() {
  const { slug } = useParams(); const navigate = useNavigate(); const [item, setItem] = useState<Row | null>(null); const [media, setMedia] = useState<MediaAsset[]>([]); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { void (async () => { try { const res = await api<{ items: Row[] }>('/admin/resources/portfolio?pageSize=100'); const found = res.items.find((x) => x.slug === slug); if (!found) { setError('المحتوى غير موجود.'); return; } setItem(found); const mediaRes = await api<{ items: MediaAsset[] }>('/admin/resources/media?pageSize=100').catch(() => ({ items: [] })); setMedia(mediaRes.items); } catch { setError('تعذر تحميل المعاينة.'); } })(); }, [slug]);
  const cover = media.find((m) => m.id === item?.coverMediaId); const title = item?.titleAr || item?.title || ''; const description = item?.descriptionAr || item?.description || ''; const videoUrl = typeof item?.videoUrl === 'string' ? item.videoUrl : ''; const src = cover?.url;
  async function publish() { if (!item) return; setBusy(true); try { await api(`/admin/resources/portfolio/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'PUBLISHED' }) }); navigate(`/portfolio/${item.slug}`); } catch { setError('تعذر النشر.'); } finally { setBusy(false); } }
  if (error) return <p role="alert" className="card p-6 text-accent">{error}</p>; if (!item) return <p className="p-6 text-slate">جارٍ تحميل المعاينة…</p>;
  return <article className="mx-auto max-w-4xl"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-slate">معاينة قبل النشر · {item.status}</p><h1 className="mt-1 text-2xl font-semibold">{title}</h1></div><div className="flex flex-wrap gap-2"><button type="button" className="btn btn-secondary px-3 py-2" onClick={() => navigate('/admin/portfolio')}>رجوع</button><button type="button" className="btn btn-primary px-3 py-2" disabled={busy} onClick={() => void publish()}>{busy ? 'جارٍ النشر…' : 'نشر'}</button></div></div>{cover?.kind === 'VIDEO' || (videoUrl && !src) ? <video controls className="card mb-4 w-full" src={cover?.kind === 'VIDEO' ? src : videoUrl} /> : src ? <img src={src} alt={cover?.alt ?? title} className="card mb-4 w-full object-cover" /> : <div className="card mb-4 p-8 text-center text-sm text-slate">لا توجد صورة أو فيديو بعد.</div>}<p className="body-pretty text-slate">{description}</p>{item.featured ? <p className="mt-4 text-sm text-accent">مثبّت في الملف الشخصي</p> : null}</article>;
}
