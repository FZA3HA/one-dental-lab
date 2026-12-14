import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { GoldCoin } from '@/components/Luxury';
import { arabicNumber } from '@/lib/site';
import { serviceName, serviceSlug, type Service } from '@/lib/useServices';

export function ServicesList({
  services,
  loading,
  limit,
}: {
  services: Service[];
  loading: boolean;
  limit?: number;
}) {
  if (loading) {
    return (
      <div aria-hidden className="border-t border-lab-gold/20">
        {Array.from({ length: limit ?? 5 }, (_, item) => (
          <div key={item} className="flex items-center justify-between border-b border-lab-gold/15 py-6">
            <span className="h-5 w-2/5 animate-pulse bg-lab-cream/10" />
            <span className="h-10 w-10 animate-pulse rounded-full bg-lab-cream/10" />
          </div>
        ))}
      </div>
    );
  }

  if (!services.length) {
    return (
      <p className="border-t border-lab-gold/20 py-8 text-sm leading-7 text-lab-sand">
        لا توجد خدمات منشورة حاليًا. تواصل معنا لمعرفة المتاح.
      </p>
    );
  }

  const items = typeof limit === 'number' ? services.slice(0, limit) : services;

  return (
    <ul className="border-t border-lab-gold/20">
      {items.map((service, index) => (
        <li key={service.id} className="border-b border-lab-gold/15">
          <Link
            to={`/services/${encodeURIComponent(serviceSlug(service))}`}
            className="service-row group flex items-center justify-between gap-6 py-5 sm:py-6"
          >
            <span className="min-w-0 text-xl font-medium text-lab-cream transition-colors duration-300 group-hover:text-lab-goldlight sm:text-2xl">
              {serviceName(service)}
            </span>
            <span className="flex flex-none items-center gap-3">
              <GoldCoin size={40}>{arabicNumber(index + 1)}</GoldCoin>
              <ArrowLeft
                size={16}
                weight="bold"
                aria-hidden
                className="text-lab-gold/60 transition-transform duration-300 group-hover:-translate-x-1"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
