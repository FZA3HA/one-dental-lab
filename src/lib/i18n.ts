import { useCallback, useEffect } from 'react';

export type Lang = 'ar';
export const STORAGE_KEY = 'onedental-lang';

const ar = {
  services: 'الخدمات',
  pricing: 'الأسعار',
  offers: 'العروض',
  portfolio: 'أعمالنا',
  testimonials: 'آراء الأطباء',
  interviews: 'المقابلات',
  about: 'من نحن',
  contact: 'تواصل معنا',
  contactCta: 'تواصل معنا',
  startRequest: 'ابدأ طلبك',
  requestPricing: 'استفسر عن السعر',
  viewDetails: 'عرض التفاصيل',
  readMore: 'اقرأ المزيد',
  empty: 'لا توجد عناصر مضافة بعد.',
  loading: 'جارٍ التحميل…',
  error: 'حدث خطأ.',
  retry: 'إعادة المحاولة',
  name: 'الاسم',
  email: 'البريد الإلكتروني',
  phone: 'رقم الهاتف',
  clinic: 'العيادة',
  message: 'الرسالة',
  submit: 'إرسال',
  sent: 'تم الإرسال.',
  comments: 'التعليقات',
  commentName: 'الاسم',
  commentBody: 'التعليق',
  postComment: 'إرسال تعليق',
  commentPending: 'تم استلام التعليق وسيظهر بعد المراجعة.',
  noComments: 'لا توجد تعليقات بعد.',
  admin: 'الإدارة',
  login: 'تسجيل الدخول',
  logout: 'تسجيل الخروج',
  username: 'اسم المستخدم',
  password: 'كلمة المرور',
  dashboard: 'لوحة التحكم',
  signIn: 'تسجيل الدخول',
  signOut: 'تسجيل الخروج',
} as const;

export type LangKey = keyof typeof ar;

export function detectLang(): Lang { return 'ar'; }

export function applyDir(_lang: Lang = 'ar', _direction?: string): void {
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';
}

export function useLang(): { lang: Lang; setLang: (l: Lang) => void; t: (k: LangKey) => string; localized: (en?: string | null, ar?: string | null) => string } {
  useEffect(() => { applyDir('ar'); }, []);
  const setLang = useCallback((_l: Lang) => { localStorage.setItem(STORAGE_KEY, 'ar'); applyDir('ar'); }, []);
  const t = useCallback((k: LangKey) => ar[k] ?? k, []);
  const localized = useCallback((_en?: string | null, arValue?: string | null) => (arValue && arValue.trim() ? arValue : ''), []);
  return { lang: 'ar', setLang, t, localized };
}
