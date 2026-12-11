import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Seo } from '@/components/Seo';

export function NotFound() {
  return (
    <>
      <Seo title="الصفحة غير موجودة — 1D | ONE DENTAL LAB" noindex />
      <PageHero title="الصفحة غير موجودة" subtitle="هذه الصفحة غير موجودة أو غير منشورة." actions={<Link className="btn btn-primary px-3 py-2" to="/">العودة للرئيسية</Link>} />
    </>
  );
}
