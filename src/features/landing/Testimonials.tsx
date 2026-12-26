import { Badge } from '@/components/ui/Badge';
import { SAMPLE_TESTIMONIALS } from '@/data/marketing';

export function Testimonials() {
  const [lead, ...rest] = SAMPLE_TESTIMONIALS;
  return (
    <section aria-labelledby="testimonials-title" className="border-y border-line bg-sidebar">
      <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="testimonials-title" className="text-lg font-semibold">
            What people say
          </h2>
          <Badge>Sample quotes, to be replaced with real reviews</Badge>
        </div>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <figure>
            <blockquote className="text-[1.625rem] leading-[1.25] font-medium tracking-[-0.025em] text-balance sm:text-[2.25rem]">
              “{lead.quote}”
            </blockquote>
            <figcaption className="mt-6 text-muted">{lead.role}</figcaption>
          </figure>
          <div className="divide-y divide-line">
            {rest.map(({ quote, role }) => (
              <figure key={role} className="py-7 first:pt-0 last:pb-0">
                <blockquote className="text-lg leading-relaxed">“{quote}”</blockquote>
                <figcaption className="mt-3 text-muted">{role}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
