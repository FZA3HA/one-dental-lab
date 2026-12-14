import type { ReactNode } from 'react';
import { Reveal, RevealWords } from '@/components/Luxury';
import logoImage from '@/assets/brand/logo.png';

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

        <div
          className="relative mx-auto hidden w-full max-w-[23rem] md:flex md:items-center md:justify-center"
          aria-hidden="true"
        >
          <span className="ghost-number">{index}</span>
          <div className="hero-emblem">
            <img src={logoImage} alt="" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
