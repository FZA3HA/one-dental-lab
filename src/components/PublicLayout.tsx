import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { publicApi } from '@/lib/api';
import type { BusinessSettings } from '@/lib/types';
import { applyDir, useLang } from '@/lib/i18n';

type NavItem = { id: string; label: string; labelAr?: string | null; href: string; order: number; visible: boolean };

export function PublicLayout() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [navigation, setNavigation] = useState<NavItem[]>([]);
  const { lang } = useLang();
  useEffect(() => {
    publicApi<BusinessSettings>('/public/settings').then((s) => { setSettings(s); applyDir(lang, s.direction); }).catch(() => setSettings(null));
    publicApi<NavItem[]>('/public/navigation').then(setNavigation).catch(() => setNavigation([]));
  }, [lang]);
  return (
    <>
      <a className="skip-link" href="#main">تجاوز إلى المحتوى</a>
      <SiteHeader settings={settings} navigation={navigation} />
      <main id="main"><Outlet context={{ settings }} /></main>
      <SiteFooter settings={settings} />
    </>
  );
}
