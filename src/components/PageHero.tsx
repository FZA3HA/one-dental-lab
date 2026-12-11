import { Reveal } from './Reveal';

export function PageHero({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-12 pt-16 md:pb-16 md:pt-24">
      <Reveal>
        {eyebrow ? <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">{eyebrow}</p> : null}
        <h1 className="hero-text-gradient heading-balance max-w-[680px] text-5xl font-semibold leading-tight md:text-6xl">{title}</h1>
        {subtitle ? <p className="body-pretty mt-5 max-w-[680px] text-lg text-slate">{subtitle}</p> : null}
        {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
      </Reveal>
    </section>
  );
}
