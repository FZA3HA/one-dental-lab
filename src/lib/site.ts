export const BRAND = 'ONE DENTAL LABORATORY';
export const BRAND_AR = 'معمل أسنان';

export const PHONE_DISPLAY = '01019090078';
export const PHONE_TEL = '+201019090078';
export const WHATSAPP_NUMBER = '201019090078';
export const WHATSAPP_MESSAGE = 'مرحبًا، أرغب في الاستفسار عن طلبات معمل الأسنان.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
export const DEVELOPER_URL = 'https://fza3ha.github.io/';

export const STATIC_DEMO = typeof __STATIC_DEMO__ !== 'undefined' && __STATIC_DEMO__;

export const NAV_ITEMS = [
  { label: 'الرئيسية', to: '/' },
  { label: 'الخدمات', to: '/services' },
  { label: 'طريقة الطلب', to: '/process' },
  { label: 'عن المعمل', to: '/about' },
  { label: 'تواصل', to: '/contact' },
] as const;

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function arabicNumber(value: number): string {
  return String(value)
    .split('')
    .map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit)
    .join('');
}
