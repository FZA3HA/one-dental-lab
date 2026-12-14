import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, PlayCircle } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { GoldCoin, Reveal } from '@/components/Luxury';
import { PageHero } from '@/components/luxury/PageHero';
import { ContactCta } from '@/components/luxury/ContactCta';
import { NotFoundPage } from './NotFoundPage';
import {
  serviceDescription,
  serviceFeatures,
  serviceName,
  serviceSummary,
  serviceWorks,
  useService,
  videoEmbedUrl,
  type WorkMedia,
} from '@/lib/useServices';
import { BRAND, PHONE_DISPLAY, PHONE_TEL, STATIC_DEMO, arabicNumber } from '@/lib/site';

function WorkFigure({ work, title }: { work: WorkMedia; title: string }) {
  const caption = work.caption?.trim() || null;
  const label = work.alt?.trim() || caption || title;
  const embed = work.kind === 'video' ? videoEmbedUrl(work.url) : null;

  return (
    <figure className="work-figure">
      <div className="work-frame">
        {work.kind === 'video' ? (
          embed ? (
            <iframe
              src={embed}
              title={caption ?? `فيديو — ${title}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video controls playsInline preload="metadata" poster={work.poster ?? undefined}>
              <source src={work.url} />
            </video>
          )
        ) : (
          <img src={work.url} alt={label} loading="lazy" />
        )}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { service, loading, notFound } = useService(slug);

  if (notFound) return <NotFoundPage />;

  if (loading || !service) {
    return (
      <>
        <Seo title={`الخدمات — ${BRAND}`} description="تفاصيل الخدمة." noindex={STATIC_DEMO} />
        <section className="border-b border-lab-gold/15">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <div aria-hidden className="space-y-5">
              <span className="block h-3 w-28 animate-pulse bg-lab-cream/10" />
              <span className="block h-14 w-2/3 animate-pulse bg-lab-cream/10" />
              <span className="block h-4 w-1/2 animate-pulse bg-lab-cream/10" />
            </div>
          </div>
        </section>
      </>
    );
  }

  const name = serviceName(service);
  const summary = serviceSummary(service);
  const description = serviceDescription(service);
  const features = serviceFeatures(service);
  const works = serviceWorks(service);
  const category = service.category?.nameAr?.trim() || 'تركيبات أسنان';

  return (
    <>
      <Seo title={`${name} — ${BRAND}`} description={summary} noindex={STATIC_DEMO} />

      <PageHero
        index="٠١"
        eyebrow={`الخدمات / ${category}`}
        title={name}
        description={summary}
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link to="/contact" className="btn-gold">
            اطلب الحالة
            <ArrowLeft size={17} weight="bold" aria-hidden />
          </Link>
          <Link
            to="/services"
            className="group inline-flex items-center gap-2 text-sm font-medium text-lab-cream transition-colors duration-300 hover:text-lab-goldlight"
          >
            كل الخدمات
            <span
              aria-hidden
              className="h-px w-8 bg-lab-gold transition-all duration-500 group-hover:w-12"
            />
          </Link>
        </div>
      </PageHero>

      <section className="border-b border-lab-gold/15 bg-lab-coal">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-20 md:grid-cols-[1.2fr_0.8fr] md:gap-16">
          <Reveal>
            <div>
              <p className="eyebrow">تفاصيل الخدمة</p>
              <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                ما تشمله الخدمة
              </h2>
              <p className="body-pretty mt-5 max-w-xl text-base leading-8 text-lab-sand">
                {description}
              </p>

              {features.length ? (
                <ul className="mt-8 border-t border-lab-gold/20">
                  {features.map((feature, index) => (
                    <li
                      key={feature}
                      className="flex items-start gap-4 border-b border-lab-gold/15 py-4"
                    >
                      <GoldCoin size={30}>{arabicNumber(index + 1)}</GoldCoin>
                      <span className="pt-0.5 text-sm leading-7 text-lab-sand">{feature}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <aside className="contact-plate p-6 sm:p-7">
              <p className="eyebrow">معلومات سريعة</p>
              <dl className="mt-6 divide-y divide-lab-gold/10 border-y border-lab-gold/15 text-sm">
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-lab-sand">القسم</dt>
                  <dd className="text-end font-medium text-lab-cream">{category}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-lab-sand">التنفيذ</dt>
                  <dd className="text-end font-medium text-lab-cream">حسب تفاصيل الحالة</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-lab-sand">الطلب</dt>
                  <dd className="text-end font-medium text-lab-cream">عبر الهاتف</dd>
                </div>
              </dl>
              <a
                href={`tel:${PHONE_TEL}`}
                aria-label={`اتصل بنا على ${PHONE_DISPLAY}`}
                className="btn-gold mt-6 w-full justify-center"
              >
                <Phone size={17} weight="fill" aria-hidden />
                اتصل بنا
              </a>
              <p className="mt-4 text-xs leading-6 text-lab-sand/80">
                الطلبات والاستفسارات عبر الهاتف.
              </p>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-lab-gold/15">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">أعمال سابقة</p>
                <h2 className="mt-5 text-3xl font-semibold leading-tight text-lab-cream sm:text-4xl">
                  من أعمال هذه الخدمة
                </h2>
              </div>
              {works.length ? (
                <p className="flex items-center gap-2 text-xs text-lab-sand/80">
                  <PlayCircle size={16} aria-hidden />
                  صور وفيديوهات منشورة لهذه الخدمة.
                </p>
              ) : null}
            </div>
          </Reveal>

          {works.length ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {works.map((work) => (
                <WorkFigure key={work.id} work={work} title={name} />
              ))}
            </div>
          ) : (
            <Reveal delay={100}>
              <div className="contact-plate mt-10 p-8 text-center">
                <p className="text-lg font-medium text-lab-cream">
                  لا توجد أعمال منشورة لهذه الخدمة بعد.
                </p>
                <p className="mt-2 text-sm leading-7 text-lab-sand">
                  يمكنك التواصل لمعرفة المزيد عن الحالات السابقة.
                </p>
              </div>
            </Reveal>
          )}

          <div className="mt-10">
            <Link
              to="/services"
              className="group inline-flex items-center gap-2 text-sm font-medium text-lab-goldlight"
            >
              العودة إلى كل الخدمات
              <ArrowLeft
                size={16}
                weight="bold"
                aria-hidden
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
