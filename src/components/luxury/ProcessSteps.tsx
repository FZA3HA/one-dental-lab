import { GoldCoin, Reveal } from '@/components/Luxury';
import { STEPS } from '@/lib/content';
import { arabicNumber } from '@/lib/site';

export function ProcessSteps() {
  return (
    <ol className="process-grid grid gap-6 md:grid-cols-3 md:gap-7">
      {STEPS.map((step, index) => (
        <li key={step.title} className="h-full">
          <Reveal delay={index * 110} className="h-full">
            <div className="lux-card">
              <div className="flex items-center justify-between gap-4">
                <GoldCoin size={46}>{arabicNumber(index + 1)}</GoldCoin>
                <span aria-hidden className="gold-rule w-16 opacity-70" />
              </div>
              <h3 className="mt-8 text-xl font-medium text-lab-cream">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-lab-sand">{step.text}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
