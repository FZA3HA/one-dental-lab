import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChatCircleDots } from '@phosphor-icons/react';
import { api, refreshCsrf } from '@/lib/api';
import { useAdmin } from '@/admin/AdminContext';
import type { DmUser } from '@/lib/dm';

export function SendMessageButton({ recipientId, label = 'إرسال رسالة', basePath = '/dm', className = 'btn btn-primary px-3 py-2' }: { recipientId?: string; label?: string; basePath?: string; className?: string }) {
  const { user } = useAdmin(); const navigate = useNavigate(); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  if (user?.role === 'OWNER' && !recipientId) return null;
  async function open() {
    if (!user) { navigate(`/login?next=${encodeURIComponent(basePath)}`); return; }
    if (user.role === 'ACCOUNTANT' || (user.role === 'EMPLOYEE' && !user.permissions.includes('manage_messages'))) { setError('لا تملك صلاحية استخدام الرسائل.'); return; }
    setBusy(true); setError('');
    try {
      await refreshCsrf();
      let targetId = recipientId;
      if (!targetId) { const lab = await api<DmUser | null>('/dm/lab'); targetId = lab?.id; }
      if (!targetId) throw new Error('تعذر فتح المحادثة.');
      if (targetId === user.id) { navigate(basePath); return; }
      const conversation = await api<{ id: string }>('/dm/conversations', { method: 'POST', body: JSON.stringify({ recipientId: targetId }) }); navigate(`${basePath}/${conversation.id}`);
    } catch { setError('تعذر فتح المحادثة.'); } finally { setBusy(false); }
  }
  return <span className="inline-flex flex-col items-start gap-1"><button type="button" className={className} disabled={busy} onClick={() => void open()}><ChatCircleDots size={18} aria-hidden />{busy ? 'جارٍ الفتح…' : label}</button>{error ? <span role="alert" className="text-xs text-accent">{error}</span> : null}</span>;
}
