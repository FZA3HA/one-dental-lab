import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { at } from './i18n';

export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'checkbox' | 'media';
export type Field = { key: string; label: string; type?: FieldType; required?: boolean; options?: { value: string; label: string }[]; help?: string; placeholder?: string; nullable?: boolean };
type Row = { id: string; [k: string]: unknown };

export function AdminResourcePage({ title, resource, fields, statusOptions, subtitle }: { title: string; resource: string; fields: Field[]; statusOptions?: string[]; subtitle?: string }) {
  const navigate = useNavigate();
  const [items, setItems] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [media, setMedia] = useState<{ id: string; url: string; kind: string }[]>([]);
  const pageSize = 25;

  async function load() {
    setLoading(true); setError('');
    try {
      const res = await api<{ items: Row[]; total: number }>(`/admin/resources/${resource}?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}${status ? `&status=${status}` : ''}`);
      setItems(res.items); setTotal(res.total);
    } catch { setError('تعذر إكمال العملية.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page, status]);
  useEffect(() => { api<{ items: { id: string; url: string; kind: string }[] }>('/admin/resources/media?pageSize=100').then((r) => setMedia(r.items)).catch(() => setMedia([])); }, []);

  function startCreate() { setEditing(null); setDraft({}); }
  function startEdit(row: Row) { setEditing(row); setDraft({ ...row }); }
  function cancel() { setEditing(null); setDraft({}); }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('');
    for (const f of fields) { const v = draft[f.key]; if (f.required && (v === null || v === undefined || v === '')) { setError(`الحقل "${at(f.label)}" مطلوب.`); setSaving(false); return; } }
    const body: Record<string, unknown> = {};
    for (const f of fields) { const v = draft[f.key]; body[f.key] = normalize(f, v); }
    if (statusOptions) body.status = draft.status;
    try {
      if (editing) await api(`/admin/resources/${resource}/${editing.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      else await api(`/admin/resources/${resource}`, { method: 'POST', body: JSON.stringify(body) });
      cancel(); await load();
    } catch { setError('تعذر إكمال العملية.'); }
    finally { setSaving(false); }
  }

  function preview(row: Row) { const slug = String(row.slug ?? ''); if (!slug) { setError('لا يمكن المعاينة قبل إضافة الرابط.'); return; } navigate(`/admin/portfolio/${slug}/preview`); }
  function gallery(row: Row) { navigate(`/admin/portfolio/${row.id}/gallery`); }

  async function remove(row: Row) {
    if (!confirm(`حذف ${String(row.name ?? row.title ?? row.label ?? row.id)}؟ لا يمكن التراجع عن هذا.`)) return;
    try { await api(`/admin/resources/${resource}/${row.id}`, { method: 'DELETE' }); await load(); } catch { setError('تعذر إكمال العملية.'); }
  }


  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold">{at(title)}</h1>{subtitle ? <p className="mt-1 text-sm text-slate">{subtitle}</p> : null}</div><button className="btn btn-primary px-3 py-2" onClick={startCreate}>إضافة</button></div>
      <div className="mb-4 flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="بحث" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(); }} /><button className="btn btn-secondary px-3 py-2" onClick={load}>بحث</button>{statusOptions ? <select className="input max-w-xs" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">كل الحالات</option>{statusOptions.map((s) => <option key={s} value={s}>{at(s)}</option>)}</select> : null}</div>
      {error ? <p role="alert" className="mb-4 text-sm text-accent">{error}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="card overflow-hidden">
          {loading ? <div className="space-y-3 p-4"><Skeleton className="h-8 w-full" /><Skeleton className="h-8 w-full" /></div> : items.length === 0 ? <div className="p-4"><EmptyState title="لا توجد عناصر بعد." /></div> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3 text-right">الاسم</th><th className="px-4 py-3 text-right">الحالة</th><th className="px-4 py-3"></th></tr></thead><tbody>{items.map((row) => <tr key={row.id} className="border-t border-ink/10"><td className="px-4 py-3 font-medium">{String(row.name ?? row.title ?? row.label ?? row.dentistName ?? row.guestName ?? row.originalFilename ?? row.invoiceNumber ?? row.id)}</td><td className="px-4 py-3">{at(String(row.status ?? ''))}</td><td className="px-4 py-3"><div className="flex flex-wrap justify-end gap-2"><button className="btn btn-secondary px-3 py-2" onClick={() => startEdit(row)}>تعديل</button>{resource === 'portfolio' ? <button className="btn btn-secondary px-3 py-2" onClick={() => preview(row)}>معاينة</button> : null}{resource === 'portfolio' ? <button className="btn btn-secondary px-3 py-2" onClick={() => gallery(row)}>المعرض</button> : null}<button className="btn btn-secondary px-3 py-2" onClick={() => remove(row)}>حذف</button></div></td></tr>)}</tbody></table></div>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 px-4 py-3 text-sm"><span>{total} إجمالي</span><div className="flex gap-2"><button className="btn btn-secondary px-3 py-2" disabled={page <= 1} onClick={() => setPage(page - 1)}>السابق</button><button className="btn btn-secondary px-3 py-2" disabled={page * pageSize >= total} onClick={() => setPage(page + 1)}>التالي</button></div></div>
        </div>
        {(editing !== null || Object.keys(draft).length > 0 || true) ? (
          <form onSubmit={save} className="card space-y-3 p-5" noValidate>
            <h2 className="text-lg font-semibold">{editing ? 'تعديل' : 'إضافة'}</h2>
            {fields.map((f) => renderField(f, draft[f.key], (v) => setDraft({ ...draft, [f.key]: v }), media))}
            {statusOptions ? <label className="block"><span className="text-sm font-medium">الحالة</span><select className="input mt-1" value={String(draft.status ?? '')} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>{statusOptions.map((s) => <option key={s} value={s}>{at(s)}</option>)}</select></label> : null}
            <div className="flex flex-wrap gap-2"><button className="btn btn-primary px-3 py-2" disabled={saving}>{saving ? 'جارٍ الحفظ…' : 'حفظ'}</button>{editing ? <button type="button" className="btn btn-secondary px-3 py-2" onClick={cancel}>إلغاء</button> : null}</div>
          </form>
        ) : null}
      </div>
      {statusOptions ? <div className="mt-4 text-xs text-slate">الحالات المتاحة: {statusOptions.map(at).join('، ')}</div> : null}
    </div>
  );
}

function normalize(f: Field, v: unknown): unknown {
  if (v === '' && f.nullable) return null;
  if (f.type === 'number') return v === '' || v === null ? null : Number(v);
  if (f.type === 'checkbox') return v === true || v === 'true';
  return v;
}

function renderField(f: Field, value: unknown, set: (v: unknown) => void, media: { id: string; url: string; kind: string }[]) {
  const v = value ?? '';
  const base = 'block';
  const input = 'input mt-1';
  if (f.type === 'textarea') return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}{f.required ? ' *' : ''}</span><textarea className={`${input} min-h-24`} value={String(v)} onChange={(e) => set(e.target.value)} required={f.required} />{f.help ? <span className="mt-1 block text-xs text-slate">{at(f.help)}</span> : null}</label>;
  if (f.type === 'number') return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}</span><input className={input} type="number" value={String(v)} onChange={(e) => set(e.target.value)} required={f.required} /></label>;
  if (f.type === 'date') return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}</span><input className={input} type="datetime-local" value={String(v).slice(0, 16)} onChange={(e) => set(e.target.value)} /></label>;
  if (f.type === 'checkbox') return <label key={f.key} className="flex items-center gap-2"><input type="checkbox" checked={value === true || value === 'true'} onChange={(e) => set(e.target.checked)} /><span className="text-sm font-medium">{at(f.label)}</span></label>;
  if (f.type === 'select') return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}</span><select className={input} value={String(v)} onChange={(e) => set(e.target.value)} required={f.required}>{f.options?.map((o) => <option key={o.value} value={o.value}>{at(o.label)}</option>)}</select></label>;
  if (f.type === 'media') return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}</span><select className={input} value={String(v)} onChange={(e) => set(e.target.value || null)}><option value="">بدون</option>{media.map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}</select></label>;
  return <label key={f.key} className={base}><span className="text-sm font-medium">{at(f.label)}{f.required ? ' *' : ''}</span><input className={input} value={String(v)} onChange={(e) => set(e.target.value)} required={f.required} placeholder={f.placeholder ? at(f.placeholder) : undefined} />{f.help ? <span className="mt-1 block text-xs text-slate">{at(f.help)}</span> : null}</label>;
}
