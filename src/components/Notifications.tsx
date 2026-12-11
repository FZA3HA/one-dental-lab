import { Link } from 'react-router-dom';
import type { DmNotification } from '@/lib/dm';

function time(value: string): string { return new Intl.DateTimeFormat('ar', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)); }

export function Notifications({ items, onReadAll, basePath = '/dm' }: { items: DmNotification[]; onReadAll: () => void | Promise<void>; basePath?: string }) {
  const unread = items.filter((n) => !n.readAt).length;
  return (
    <section className="card p-4" aria-label="الإشعارات">
      <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">الإشعارات {unread ? <span className="ms-1 rounded-full bg-accent px-2 py-0.5 text-xs text-white">{unread}</span> : null}</h2>{items.length ? <button type="button" className="btn btn-secondary px-3 py-2 text-sm" onClick={() => void onReadAll()}>تعليم الكل كمقروء</button> : null}</div>
      {items.length === 0 ? <p className="text-sm text-slate">لا توجد إشعارات.</p> : <ul className="max-h-72 space-y-2 overflow-y-auto">{items.slice(0, 12).map((n) => { const to = n.conversationId ? `${basePath}/${n.conversationId}` : basePath; const body = <div className={`rounded-xl p-3 text-sm ${n.readAt ? 'bg-offwhite' : 'bg-accent/10'}`}><div className="flex items-start justify-between gap-3"><p className="font-medium">{n.title}</p><time className="shrink-0 text-xs text-slate" dateTime={n.createdAt}>{time(n.createdAt)}</time></div>{n.body ? <p className="mt-1 line-clamp-2 text-slate">{n.body}</p> : null}</div>; return <li key={n.id}>{n.conversationId ? <Link to={to}>{body}</Link> : body}</li>; })}</ul>}
    </section>
  );
}
