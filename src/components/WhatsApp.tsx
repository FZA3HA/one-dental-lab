import { WhatsappLogo } from '@phosphor-icons/react';
import type { BusinessSettings } from '@/lib/types';

export function WhatsAppLink({ settings, message, className = '', children }: { settings?: BusinessSettings | null; message?: string; className?: string; children?: React.ReactNode }) {
  if (!settings?.whatsapp) return null;
  const phone = settings.whatsapp.replace(/\D/g, '');
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return <a className={`inline-flex items-center gap-2 ${className}`} href={`https://wa.me/${phone}${text}`} target="_blank" rel="noreferrer"><WhatsappLogo size={18} aria-hidden />{children ?? 'WhatsApp'}</a>;
}
