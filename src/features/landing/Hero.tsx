import { Play } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PaymentRunway } from '@/features/dashboard/PaymentRunway';
import { useEnterDemo } from '@/hooks/useEnterDemo';
import { DashboardPreview } from './DashboardPreview';
import { PreviewStore } from './PreviewStore';

export function Hero() {
  const enterDemo = useEnterDemo();
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[46rem] bg-[radial-gradient(60rem_30rem_at_72%_38%,rgb(124_92_252/0.2),transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-[1240px] items-end gap-x-12 gap-y-7 px-5 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.35fr_1fr]">
        <h1 className="text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-[4.5rem]">
          Take Control of All Your Subscriptions
        </h1>
        <div className="lg:pb-2">
          <p className="max-w-[46ch] text-lg leading-relaxed text-muted">
            Subly puts every plan, renewal date and price rise in one place, so you know what leaves your account next
            and what it adds up to.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to="/register" size="lg">
              Get Started
            </ButtonLink>
            <Button
              size="lg"
              variant="secondary"
              icon={<Play className="size-4 fill-current" aria-hidden />}
              onClick={enterDemo}
            >
              View Demo
            </Button>
          </div>
        </div>
      </div>

      <div className="relative mt-12 sm:mt-14">
        <PreviewStore interactive>
          <PaymentRunway variant="hero" />
        </PreviewStore>
      </div>

      <div className="relative mx-auto mt-10 max-w-[1240px] px-3 sm:mt-14 sm:px-8">
        <DashboardPreview />
      </div>
    </section>
  );
}
