import { useState } from 'react';
import { publicApi } from '@/lib/api';
import { useLang } from '@/lib/i18n';

export function ContactForm({ relatedType, relatedId, relatedTitle, serviceInterest, offerInterest, compact }: { relatedType?: string; relatedId?: string; relatedTitle?: string; serviceInterest?: string; offerInterest?: string; compact?: boolean }) {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', phone: '', clinicName: '', message: '', honeypot: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setState('sending');
    if (!form.name.trim() || !form.message.trim()) { setState('error'); return; }
    try {
      await publicApi('/public/contact', { method: 'POST', body: JSON.stringify({ ...form, relatedType, relatedId, relatedTitle, serviceInterest, offerInterest }) });
      setState('sent'); setForm({ name: '', email: '', phone: '', clinicName: '', message: '', honeypot: '' });
    } catch { setState('error'); }
  }
  return (
    <form onSubmit={onSubmit} className={`space-y-4 ${compact ? '' : 'card p-6'}`} noValidate>
      <div aria-hidden className="hidden"><label>الموقع<input value={form.honeypot} onChange={(e) => setForm({ ...form, honeypot: e.target.value })} /></label></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-sm font-medium">{t('name')}<span className="text-accent"> *</span></span><input className="input mt-1" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={120} /></label>
        <label className="block"><span className="text-sm font-medium">{t('clinic')}</span><input className="input mt-1" value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} maxLength={160} /></label>
        <label className="block"><span className="text-sm font-medium">{t('email')}</span><input className="input mt-1" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} /></label>
        <label className="block"><span className="text-sm font-medium">{t('phone')}</span><input className="input mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={64} /></label>
      </div>
      <label className="block"><span className="text-sm font-medium">{t('message')}<span className="text-accent"> *</span></span><textarea className="input mt-1 min-h-28" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={5000} /></label>
      <button className="btn btn-primary px-3 py-2" disabled={state === 'sending'}>{state === 'sending' ? t('loading') : t('submit')}</button>
      {state === 'sent' ? <p role="status" className="text-sm text-accent">{t('sent')}</p> : null}
      {state === 'error' ? <p role="alert" className="text-sm text-accent">تعذر الإرسال. تحقق من الحقول المطلوبة.</p> : null}
    </form>
  );
}
