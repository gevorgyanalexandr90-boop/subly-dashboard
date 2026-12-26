import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { Accordion } from '@/components/ui/Accordion';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FAQ, LANDING_SECTIONS } from '@/data/marketing';
import { SERVICES } from '@/data/services';
import { useEnterDemo } from '@/hooks/useEnterDemo';
import { scrollToSection } from './scrollToSection';

export function FaqSection() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-[1240px] scroll-mt-16 gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1.7fr] lg:gap-16"
    >
      <h2 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[2.75rem]">
        Questions people ask first
      </h2>
      <Accordion items={FAQ} className="border-y border-line" />
    </section>
  );
}

export function CallToAction() {
  const enterDemo = useEnterDemo();
  const services = SERVICES.slice(0, 16);
  const middle = (services.length - 1) / 2;
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="overflow-hidden rounded-[2rem] bg-primary-fill px-6 pt-12 text-center text-white sm:px-12 sm:pt-16">
        <h2 className="mx-auto max-w-2xl text-[2rem] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-5xl">
          Find out what next month will cost you
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/register" size="lg" variant="onPrimary">
            Get Started
          </ButtonLink>
          <Button size="lg" variant="onPrimaryOutline" onClick={enterDemo}>
            View Demo
          </Button>
        </div>
        <div aria-hidden className="-mx-6 mt-12 flex justify-center gap-3 sm:-mx-12 sm:gap-4">
          {services.map((service, i) => (
            // A gentle arc, cropped by the bottom edge of the panel.
            <span key={service.id} style={{ transform: `translateY(${8 + (i - middle) ** 2 * 0.55}px)` }}>
              <ServiceLogo service={{ ...service, serviceId: service.id }} size="lg" className="max-sm:size-12" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINKS = [
  {
    title: 'App',
    links: [
      { to: '/app/dashboard', label: 'Dashboard' },
      { to: '/app/subscriptions', label: 'Subscriptions' },
      { to: '/app/analytics', label: 'Analytics' },
      { to: '/app/calendar', label: 'Calendar' },
      { to: '/app/budget', label: 'Budget' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/register', label: 'Create account' },
      { to: '/login', label: 'Log in' },
      { to: '/forgot-password', label: 'Reset password' },
      { to: '/app/help', label: 'Help Center' },
    ],
  },
];

export function Footer() {
  const linkStyle = 'rounded text-muted transition-colors hover:text-ink';
  return (
    <footer className="border-t border-line bg-sidebar">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="max-md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-muted">Every plan, renewal date and price rise in one place.</p>
        </div>
        <nav aria-label="Product">
          <h2 className="text-sm font-semibold tracking-normal">Product</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {LANDING_SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <button type="button" className={linkStyle} onClick={() => scrollToSection(id)}>
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {FOOTER_LINKS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-sm font-semibold tracking-normal">{title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={linkStyle}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-[1240px] border-t border-line px-5 py-6 text-[0.8125rem] text-muted sm:px-8">
        <p>
          © {new Date().getFullYear()} Subly. Service names and logos belong to their owners, who are not affiliated
          with Subly.
        </p>
      </div>
    </footer>
  );
}
