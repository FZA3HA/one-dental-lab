import type { ReactNode } from 'react';
import { GoldRing, GoldSphere, Reveal, RevealWords } from '@/components/Luxury';

export function PageHero({
  index,
  eyebrow,
  title,
  highlight,
  description,
  children,
}: {
  index: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-lab-gold/15">
      <div className="luxury-canvas" aria-hidden="true">
        <div className="luxury-glow" />
        <div className="luxury-grid" />
        <div className="luxury-vignette" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:gap-8 lg:py-24">
        <div>
          <Reveal>
            <p className="eyebrow">
              {index} / {eyebrow}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="heading-balance mt-6 text-[2.6rem] font-semibold leading-[1.18] text-lab-cream sm:text-5xl lg:text-6xl lg:leading-[1.14]">
              {title}
              {highlight ? (
                <>
                  {' '}
                  <span className="brand-gold">{highlight}</span>
                </>
              ) : null}
            </h1>
          </Reveal>
          <RevealWords
            text={description}
            className="body-pretty mt-5 max-w-xl text-base leading-8 text-lab-sand sm:text-lg sm:leading-9"
          />
          {children ? <Reveal delay={180}>{children}</Reveal> : null}
        </div>

        <div className="luxury-stage relative mx-auto hidden aspect-square w-full max-w-[24rem] md:block" aria-hidden="true">
          <span className="ghost-number">{index}</span>
          <div className="orbit-line" />
          <GoldRing className="inset-0 m-auto w-[92%]" hole={61} outer={80} duration={38} />
          <GoldRing className="inset-0 m-auto w-[54%]" hole={52} outer={72} tilt="rotateX(58deg) rotateZ(28deg)" duration={24} />
          <GoldSphere className="inset-0 m-auto h-16 w-16" />
          <GoldSphere className="right-[8%] top-[16%] h-3.5 w-3.5 [animation-delay:1.4s]" />
          <GoldSphere className="bottom-[18%] left-[12%] h-2.5 w-2.5 [animation-delay:2.4s]" />
          <span className="gold-dust left-[14%] top-[24%]" />
          <span className="gold-dust right-[18%] bottom-[16%] [animation-delay:2s]" />
        </div>
      </div>
    </section>
  );
}
