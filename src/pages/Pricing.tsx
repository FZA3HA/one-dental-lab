import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { EmptyState } from '@/components/EmptyState';
import { Seo } from '@/components/Seo';
import { useApi } from '@/lib/useApi';
import { useLang } from '@/lib/i18n';
import { money } from '@/lib/format';
import type { Service } from '@/lib/types';

export function Pricing() {
  const { t, localized } = useLang();
  const { data, loading } = useApi<{ items: Service[] }>('/public/services');
  return (
    <>
      <Seo title={`${t('pricing')} — 1D | ONE DENTAL LAB`} />
      <PageHero eyebrow={t('pricing')} title={t('pricing')} subtitle="الأسعار من الإعدادات المحفوظة. حسب الطلب عندما لا يتم تحديد سعر." actions={<Link className="btn btn-accent px-3 py-2" to="/contact">{t('requestPricing')}</Link>} />
      <section className="mx-auto max-w-5xl px-6 py-12">
        {loading ? <p className="text-slate">{t('loading')}</p> : data?.items.length ? <div className="card overflow-hidden"><table className="w-full text-right text-sm"><thead className="bg-ink/5"><tr><th className="px-4 py-3">{t('services')}</th><th className="px-4 py-3">{t('pricing')}</th><th className="px-4 py-3"></th></tr></thead><tbody>{data.items.map((s) => <tr key={s.id} className="border-t border-ink/10"><td className="px-4 py-4"><Link className="font-semibold" to={`/services/${s.slug}`}>{localized(s.name, s.nameAr)}</Link>{s.unit ? <p className="text-xs text-slate">{s.unit}</p> : null}</td><td className="px-4 py-4">{s.price ? money(s.price, s.currency, 'ar') : 'حسب الطلب'}{s.previousPrice ? <span className="ms-2 text-xs text-slate line-through">{money(s.previousPrice, s.currency, 'ar')}</span> : null}</td><td className="px-4 py-4"><Link className="text-sm font-medium text-accent" to={`/services/${s.slug}`}>{t('viewDetails')}</Link></td></tr>)}</tbody></table></div> : <EmptyState title={t('empty')} />}
      </section>
    </>
  );
}
