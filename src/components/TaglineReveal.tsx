import { motion, useReducedMotion } from 'framer-motion';

export function TaglineReveal({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <section className="border-y border-ink/10 bg-white py-20" aria-label={text}>
      <div className="mx-auto max-w-[680px] px-6">
        <h2 className="heading-balance text-4xl font-semibold leading-tight md:text-5xl">
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              className="inline-block"
              initial={reduce ? { color: 'var(--midnight)' } : { color: 'rgba(11,23,40,0.3)' }}
              whileInView={{ color: 'var(--midnight)' }}
              viewport={{ once: true, margin: '-20% 0px -20% 0px' }}
              transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}{' '}
            </motion.span>
          ))}
        </h2>
      </div>
    </section>
  );
}
