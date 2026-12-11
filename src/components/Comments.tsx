import { useEffect, useState } from 'react';
import { publicApi } from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { dateFmt } from '@/lib/format';

type Comment = { id: string; displayName: string; body: string; createdAt: string };

export function Comments({ contentType, contentId }: { contentType: 'PORTFOLIO' | 'ARTICLE' | 'INTERVIEW' | 'POST'; contentId: string }) {
  const { t } = useLang();
  const [comments, setComments] = useState<Comment[]>([]);
  const [form, setForm] = useState({ displayName: '', email: '', body: '', honeypot: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function load() { try { setComments(await publicApi<Comment[]>(`/public/comments?contentType=${contentType}&contentId=${encodeURIComponent(contentId)}`)); } catch { setComments([]); } }
  useEffect(() => { load(); }, [contentType, contentId]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setState('sending');
    try { await publicApi('/public/comments', { method: 'POST', body: JSON.stringify({ contentType, contentId, ...form }) }); setState('sent'); setForm({ displayName: '', email: '', body: '', honeypot: '' }); await load(); }
    catch { setState('error'); }
  }
  return (
    <section className="mt-12" aria-label={t('comments')}>
      <h2 className="text-xl font-semibold">{t('comments')}</h2>
      <form onSubmit={submit} className="card mt-4 space-y-3 p-5" noValidate>
        <div aria-hidden className="hidden"><label>الموقع<input value={form.honeypot} onChange={(e) => setForm({ ...form, honeypot: e.target.value })} /></label></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="text-sm font-medium">{t('commentName')}</span><input className="input mt-1" required value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} maxLength={120} /></label>
          <label className="block"><span className="text-sm font-medium">{t('email')}</span><input className="input mt-1" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} /></label>
        </div>
        <label className="block"><span className="text-sm font-medium">{t('commentBody')}</span><textarea className="input mt-1 min-h-24" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={4000} /></label>
        <button className="btn btn-secondary px-3 py-2" disabled={state === 'sending'}>{t('postComment')}</button>
        {state === 'sent' ? <p role="status" className="text-sm text-accent">{t('commentPending')}</p> : null}
        {state === 'error' ? <p role="alert" className="text-sm text-accent">تعذر إرسال التعليق.</p> : null}
      </form>
      <ul className="mt-6 space-y-3">
        {comments.length === 0 ? <li className="text-sm text-slate">{t('noComments')}</li> : comments.map((c) => <li key={c.id} className="card p-4"><div className="flex items-center justify-between gap-3"><span className="font-semibold">{c.displayName}</span><span className="text-xs text-slate">{dateFmt(c.createdAt, 'ar')}</span></div><p className="body-pretty mt-2 text-sm text-slate">{c.body}</p></li>)}
      </ul>
    </section>
  );
}
