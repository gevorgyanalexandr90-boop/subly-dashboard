import { STEPS } from '@/data/marketing';
import { Section } from './Section';

/** Three steps on one line, echoing the runway: each stop has its day marker. */
export function HowItWorks() {
  return (
    <div className="border-y border-line bg-sidebar">
      <Section id="how-it-works" title="From scattered charges to a clear plan">
        <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
          {STEPS.map(({ title, body }, i) => (
            <li key={title} className="relative pl-16 md:pr-10 md:pl-0">
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-5.5 left-5.5 h-[calc(100%+2.5rem)] w-px bg-line-strong md:left-0 md:h-px md:w-full"
                />
              )}
              <span className="absolute top-0 left-0 grid size-11 place-items-center rounded-full border border-line-strong bg-raised text-base font-semibold md:relative">
                {i + 1}
              </span>
              <h3 className="text-xl font-semibold tracking-[-0.025em] md:mt-7">{title}</h3>
              <p className="mt-2.5 max-w-[42ch] text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
