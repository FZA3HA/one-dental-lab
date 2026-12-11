import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Archive, ArrowRight, Bell, ChatCircleDots, FilePdf, MagnifyingGlass, Paperclip, PushPin, Trash, WarningCircle } from '@phosphor-icons/react';
import { api, refreshCsrf } from '@/lib/api';
import { useAdmin } from '@/admin/AdminContext';
import { useDm } from '@/hooks/useDm';
import { Notifications } from '@/components/Notifications';
import { SendMessageButton } from '@/components/SendMessageButton';
import { Seo } from '@/components/Seo';
import type { DmAttachment, DmConversation, DmMessage, DmUser } from '@/lib/dm';

function conversationId(c: DmConversation): string { return c.conversationId ?? c.id ?? ''; }
function participant(c: DmConversation | undefined): DmUser | null { return c?.participant ?? c?.otherParticipant ?? null; }
function nameOf(u: DmUser | null): string { return u?.displayName || u?.username || 'مستخدم'; }
function avatarOf(u: DmUser | null): string | null { return u?.profilePhotoMedia?.url ?? null; }
function time(value?: string | null): string { return value ? new Intl.DateTimeFormat('ar', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) : ''; }
function shortTime(value?: string | null): string { return value ? new Intl.DateTimeFormat('ar', { hour: '2-digit', minute: '2-digit' }).format(new Date(value)) : ''; }
function statusLabel(status: string): string { return status === 'READ' ? 'تمت القراءة' : status === 'DELIVERED' ? 'تم الاستلام' : 'أُرسلت'; }
function attachmentName(a: DmAttachment): string { return a.originalFilename ?? a.filename ?? 'ملف مرفق'; }

function AttachmentView({ attachment }: { attachment: DmAttachment }) {
  const url = attachment.url ?? ''; const mime = attachment.mimeType ?? ''; const name = attachmentName(attachment); if (!url) return null;
  if (mime.startsWith('image/')) return <a href={url} target="_blank" rel="noreferrer" className="mt-2 block"><img src={url} alt={name} className="max-h-72 w-full rounded-xl object-cover" loading="lazy" /></a>;
  if (mime.startsWith('video/')) return <video controls className="mt-2 max-h-72 w-full rounded-xl" src={url} />;
  return <a href={url} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 rounded-xl border border-ink/10 p-3 text-sm"><FilePdf size={20} aria-hidden /><span className="min-w-0 truncate">{name}</span></a>;
}

function Avatar({ user, size = 'md' }: { user: DmUser | null; size?: 'sm' | 'md' }) {
  const src = avatarOf(user); const cls = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'; return <span className={`${cls} shrink-0 overflow-hidden rounded-full bg-midnight/10`}>{src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-midnight">{nameOf(user).slice(0, 1)}</span>}</span>;
}

export function DmPage({ basePath = '/dm', adminMode = false }: { basePath?: string; adminMode?: boolean }) {
  const { conversationId: routeConversationId } = useParams(); const activeId = routeConversationId ?? ''; const navigate = useNavigate(); const { user } = useAdmin(); const dm = useDm(user);
  const [messages, setMessages] = useState<DmMessage[]>([]); const [messagesLoading, setMessagesLoading] = useState(false); const [loadError, setLoadError] = useState(''); const [sendError, setSendError] = useState(''); const [sending, setSending] = useState(false); const [text, setText] = useState(''); const [file, setFile] = useState<File | null>(null); const [search, setSearch] = useState(''); const [archived, setArchived] = useState(false); const [archivedItems, setArchivedItems] = useState<DmConversation[]>([]); const [recipients, setRecipients] = useState<DmUser[]>([]); const [recipientSearch, setRecipientSearch] = useState(''); const [showRecipients, setShowRecipients] = useState(false); const [actionError, setActionError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null); const fileRef = useRef<HTMLInputElement | null>(null); const userId = user?.id ?? '';

  const activeConversation = useMemo(() => [...dm.conversations, ...archivedItems].find((c) => conversationId(c) === activeId), [dm.conversations, archivedItems, activeId]); const other = participant(activeConversation); const otherName = nameOf(other);

  const loadMessages = useCallback(async () => {
    if (!activeId || !userId) { setMessages([]); return; } setMessagesLoading(true); setLoadError('');
    try {
      const loaded = await api<DmMessage[]>(`/dm/conversations/${activeId}/messages?limit=100`); setMessages(loaded);
      const incomingSent = loaded.filter((m) => m.receiverId === userId && m.status === 'SENT'); await Promise.all(incomingSent.map((m) => api(`/dm/messages/${m.id}/delivered`, { method: 'POST', body: '{}' }).catch(() => undefined)));
    } catch { setLoadError('تعذر تحميل الرسائل.'); } finally { setMessagesLoading(false); }
  }, [activeId, userId]);

  const refreshArchived = useCallback(async () => { if (!archived) return; const items = await api<DmConversation[]>('/dm/conversations?archived=true').catch(() => []); setArchivedItems(items); }, [archived]);
  const reloadAll = useCallback(async () => { await dm.reload(); await loadMessages(); await refreshArchived(); }, [dm, loadMessages, refreshArchived]);

  useEffect(() => { void loadMessages(); }, [loadMessages, dm.realtimeVersion]);
  useEffect(() => { if (activeId && userId) void (async () => { await refreshCsrf().catch(() => undefined); await api(`/dm/conversations/${activeId}/read`, { method: 'POST', body: '{}' }).catch(() => undefined); await loadMessages(); await dm.reload(); })(); }, [activeId, userId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void refreshArchived(); }, [refreshArchived, dm.realtimeVersion]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages.length, activeId]);
  useEffect(() => { if (!showRecipients) return; const q = recipientSearch.trim(); api<DmUser[]>(`/dm/recipients${q ? `?q=${encodeURIComponent(q)}` : ''}`).then(setRecipients).catch(() => setRecipients([])); }, [showRecipients, recipientSearch]);

  const conversations = (archived ? archivedItems : dm.conversations).filter((c) => { const q = search.trim(); if (!q) return true; return nameOf(participant(c)).includes(q) || (c.lastMessagePreview ?? '').includes(q); });
  const canManage = Boolean(user && (user.role === 'OWNER' || (user.role === 'EMPLOYEE' && user.permissions.includes('manage_messages'))));
  const isOwner = user?.role === 'OWNER';

  async function send(e: React.FormEvent) { e.preventDefault(); if (!activeId || (!text.trim() && !file) || sending) return; setSending(true); setSendError(''); try { await refreshCsrf(); await dm.sendMessage(activeId, text.trim(), typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, undefined, file ?? undefined); setText(''); setFile(null); if (fileRef.current) fileRef.current.value = ''; await loadMessages(); } catch { setSendError('تعذر إرسال الرسالة. تأكد من الملف أو النص.'); } finally { setSending(false); } }
  async function openRecipient(recipientId: string) { try { await refreshCsrf(); const conversation = await api<{ id: string }>('/dm/conversations', { method: 'POST', body: JSON.stringify({ recipientId }) }); setShowRecipients(false); navigate(`${basePath}/${conversation.id}`); await dm.reload(); } catch { setActionError('تعذر فتح المحادثة.'); } }
  async function updateParticipant(action: 'mute' | 'archive' | 'pin', value: boolean) { if (!activeId) return; try { await refreshCsrf(); await api(`/dm/conversations/${activeId}/${action}`, { method: 'POST', body: JSON.stringify({ [action === 'mute' ? 'muted' : action === 'archive' ? 'archived' : 'pinned']: value }) }); await reloadAll(); if (action === 'archive' && value) navigate(basePath); } catch { setActionError('تعذر تحديث المحادثة.'); } }
  async function report(messageId: string) { try { await refreshCsrf(); await api(`/dm/messages/${messageId}/report`, { method: 'POST', body: '{}' }); setActionError('تم إرسال البلاغ.'); } catch { setActionError('تعذر إرسال البلاغ.'); } }
  async function blockParticipant() { if (!other || !isOwner) return; try { await refreshCsrf(); await api(`/dm/users/${other.id}/block`, { method: 'POST', body: JSON.stringify({ blocked: true }) }); setActionError('تم تقييد الحساب.'); } catch { setActionError('تعذر تقييد الحساب.'); } }

  const inboxPanel = <aside className={`${activeId ? 'hidden lg:flex' : 'flex'} min-h-[65vh] flex-col gap-4 lg:w-[360px] lg:shrink-0`} aria-label="قائمة المحادثات">
    <div className="flex items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{adminMode ? 'الرسائل الخاصة' : 'الرسائل'}</h1><button type="button" className="btn btn-primary px-3 py-2 text-sm" onClick={() => setShowRecipients((v) => !v)}><ChatCircleDots size={16} aria-hidden />جديدة</button></div>
    <div className="flex items-center gap-2"><SendMessageButton basePath={basePath} className="btn btn-secondary px-3 py-2 text-sm" /></div>
    <label className="relative block"><span className="sr-only">بحث في المحادثات</span><MagnifyingGlass size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden /><input className="input ps-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث في المحادثات" /></label>
    {adminMode ? <div className="flex gap-2"><button type="button" className={`btn px-3 py-2 text-sm ${archived ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setArchived(false)}>الحالية</button><button type="button" className={`btn px-3 py-2 text-sm ${archived ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setArchived(true)}>المؤرشفة</button></div> : null}
    {showRecipients ? <section className="card p-3"><input className="input mb-2" value={recipientSearch} onChange={(e) => setRecipientSearch(e.target.value)} placeholder="ابحث عن اسم المستخدم" /><div className="max-h-56 space-y-1 overflow-y-auto">{recipients.length ? recipients.map((r) => <button type="button" key={r.id} className="flex w-full items-center gap-2 rounded-lg p-2 text-start text-sm hover:bg-ink/5" onClick={() => void openRecipient(r.id)}><Avatar user={r} size="sm" /><span className="min-w-0 flex-1 truncate">{nameOf(r)}</span></button>) : <p className="p-3 text-sm text-slate">لا يوجد مستخدمون متاحون.</p>}</div></section> : null}
    <div className="card min-h-0 flex-1 overflow-hidden"><ul className="max-h-[58vh] divide-y divide-ink/10 overflow-y-auto lg:max-h-[65vh]">{conversations.length === 0 ? <li className="p-6 text-center text-sm text-slate">لا توجد محادثات بعد.</li> : conversations.map((c) => { const id = conversationId(c); const p = participant(c); return <li key={id}><Link to={`${basePath}/${id}`} className={`flex items-center gap-3 p-3 transition hover:bg-ink/5 ${id === activeId ? 'bg-ink/5' : ''}`}><Avatar user={p} /><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><strong className="truncate text-sm">{nameOf(p)}</strong><time className="shrink-0 text-xs text-slate" dateTime={c.lastMessageAt ?? undefined}>{shortTime(c.lastMessageAt)}</time></span><span className="mt-1 flex items-center justify-between gap-2"><span className="truncate text-xs text-slate">{c.lastMessagePreview || 'لا توجد رسائل بعد.'}</span>{c.unreadCount ? <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">{c.unreadCount}</span> : null}</span>{c.pinned ? <span className="mt-1 text-xs text-accent">مثبّت</span> : null}</span></Link></li>; })}</ul></div>
  </aside>;

  return <div className="mx-auto max-w-7xl px-4 py-6 md:px-6"><Seo title="الرسائل - 1D | ONE DENTAL LAB" noindex /><div className="lg:flex lg:gap-6">
    {inboxPanel}
    <section className={`${activeId ? 'flex' : 'hidden lg:flex'} card min-h-[65vh] min-w-0 flex-1 flex-col overflow-hidden`} aria-label="المحادثة">
      {!activeId ? <div className="m-auto max-w-sm p-8 text-center"><ChatCircleDots size={40} className="mx-auto mb-4 text-accent" aria-hidden /><h2 className="text-xl font-semibold">اختر محادثة</h2><p className="mt-2 text-sm text-slate">أرسل رسالة إلى المعمل أو افتح محادثة موجودة.</p><div className="mt-5"><SendMessageButton basePath={basePath} /></div></div> : <>
        <header className="flex items-center gap-3 border-b border-ink/10 p-4"><button type="button" className="btn btn-secondary px-2 py-2 lg:hidden" aria-label="رجوع" onClick={() => navigate(basePath)}><ArrowRight size={18} aria-hidden /></button><Avatar user={other} /><div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{otherName}</h2><p className="text-xs text-slate">{dm.connected ? 'متصل · تحديث لحظي' : 'جارٍ إعادة الاتصال · تحديث دوري'}</p></div></header>
        {canManage ? <div className="flex flex-wrap gap-2 border-b border-ink/10 p-3"><button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void dm.markUnread(activeId).then(loadMessages)}>تعليم كغير مقروء</button><button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void dm.markRead(activeId).then(loadMessages)}>تعليم كمقروء</button><button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void updateParticipant('pin', !(activeConversation?.pinned ?? false))}><PushPin size={15} aria-hidden />{activeConversation?.pinned ? 'إلغاء التثبيت' : 'تثبيت'}</button><button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void updateParticipant('mute', !(activeConversation?.muted ?? false))}>{activeConversation?.muted ? 'إلغاء الكتم' : 'كتم'}</button><button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void updateParticipant('archive', true)}><Archive size={15} aria-hidden />أرشفة</button>{isOwner ? <button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void blockParticipant()}><Trash size={15} aria-hidden />تقييد الحساب</button> : null}</div> : null}
        {actionError ? <p role="alert" className="m-3 text-sm text-accent">{actionError}</p> : null}
        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {messagesLoading ? <p className="text-sm text-slate">جارٍ تحميل الرسائل…</p> : loadError ? <p role="alert" className="text-sm text-accent">{loadError}</p> : messages.length === 0 ? <p className="m-auto text-center text-sm text-slate">لا توجد رسائل بعد. ابدأ المحادثة.</p> : messages.map((m) => { const mine = m.senderId === userId; return <article key={m.id} className={`max-w-[88%] rounded-2xl p-3 text-sm sm:max-w-[75%] ${mine ? 'ms-auto bg-midnight text-white' : 'me-auto bg-offwhite text-ink'}`}><p className="whitespace-pre-wrap break-words">{m.text}</p>{(m.attachments ?? []).map((a) => <AttachmentView key={a.id} attachment={a} />)}<div className={`mt-2 flex items-center justify-between gap-3 text-xs ${mine ? 'text-white/70' : 'text-slate'}`}><time dateTime={m.createdAt}>{time(m.createdAt)}</time><span className="inline-flex items-center gap-1">{mine ? statusLabel(m.status) : null}{!mine ? <button type="button" className="underline" onClick={() => void report(m.id)} aria-label="إبلاغ عن رسالة"><WarningCircle size={13} aria-hidden /></button> : null}</span></div></article>; }) }<div ref={endRef} /></div>
        <form onSubmit={(e) => void send(e)} className="border-t border-ink/10 p-3" noValidate><div className="flex items-end gap-2"><label className="btn btn-secondary shrink-0 px-3 py-2" aria-label="إرفاق ملف"><Paperclip size={18} aria-hidden /><input ref={fileRef} type="file" className="sr-only" accept="image/*,video/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label><label className="min-w-0 flex-1"><span className="sr-only">كتابة رسالة</span><textarea className="input max-h-32 min-h-11 resize-y py-2" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالة…" maxLength={5000} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(e as unknown as React.FormEvent); } }} /></label><button type="submit" className="btn btn-primary shrink-0 px-3 py-2" disabled={sending || (!text.trim() && !file)}>{sending ? 'جارٍ الإرسال…' : 'إرسال'}</button></div>{file ? <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate"><span className="truncate">{file.type.startsWith('image/') ? 'صورة' : file.type.startsWith('video/') ? 'فيديو' : 'ملف'} · {file.name}</span><button type="button" className="underline" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }}>إزالة</button></div> : null}{sendError ? <p role="alert" className="mt-2 text-xs text-accent">{sendError}</p> : null}</form>
      </>}
    </section>
  </div>
  {user?.role !== 'ACCOUNTANT' ? <div className="mt-6 grid gap-4 lg:grid-cols-2"><Notifications items={dm.notifications} onReadAll={dm.markAllNotificationsRead} basePath={basePath} /><section className="card p-4"><div className="mb-3 flex items-center gap-2"><Bell size={18} aria-hidden /><h2 className="font-semibold">الحالة</h2></div><p className="text-sm text-slate">الرسائل غير المقروءة: {dm.unreadCount}</p><p className="mt-2 text-xs text-slate">الصور، الفيديو، والملفات تُرفع بعد التحقق من النوع والحجم. الرسائل خاصة بالمحادثة ولا تظهر للعامة.</p></section></div> : null}
  </div>;
}