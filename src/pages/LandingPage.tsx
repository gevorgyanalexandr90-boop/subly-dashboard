import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CallToAction, FaqSection, Footer } from '@/features/landing/Closing';
import { Features } from '@/features/landing/Features';
import { Hero } from '@/features/landing/Hero';
import { HowItWorks } from '@/features/landing/HowItWorks';
import { LandingNav } from '@/features/landing/LandingNav';
import { Pricing } from '@/features/landing/Pricing';
import { scrollToSection } from '@/features/landing/scrollToSection';
import { Testimonials } from '@/features/landing/Testimonials';

export function LandingPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1));
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hash]);

  return (
    <div lang="en">
      <LandingNav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Pricing />
        <Testimonials />
        <FaqSection />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
