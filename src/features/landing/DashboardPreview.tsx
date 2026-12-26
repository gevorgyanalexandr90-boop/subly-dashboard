import { useEffect, useRef, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { ComparisonCard } from '@/features/dashboard/ComparisonCard';
import { DistributionCard } from '@/features/dashboard/DistributionCard';
import { SpendingSummary } from '@/features/dashboard/SpendingSummary';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { PreviewStore } from './PreviewStore';

const DESIGN_WIDTH = 1320;

/** The real dashboard on sample data, scaled to fit the page. On phones it shows the phone layout. */
export function DashboardPreview() {
  const wide = useMediaQuery('(min-width: 1024px)');
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 1, height: 720 });

  useEffect(() => {
    if (!wide) return;
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return;
    const update = () => {
      const scale = frame.clientWidth / DESIGN_WIDTH;
      setSize({ scale, height: content.offsetHeight * scale });
    };
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  }, [wide]);

  return (
    <figure className="rounded-[22px] border border-line-strong bg-surface/50 p-1.5 shadow-pop backdrop-blur-xl sm:p-2.5">
      <PreviewStore>
        <div
          ref={frameRef}
          className="relative overflow-hidden rounded-2xl border border-line bg-bg"
          style={wide ? { height: size.height } : { maxHeight: 620 }}
        >
          <div
            ref={contentRef}
            className={wide ? 'flex origin-top-left' : undefined}
            style={wide ? { width: DESIGN_WIDTH, transform: `scale(${size.scale})` } : undefined}
          >
            {wide && (
              <div className="w-60 shrink-0 border-r border-line">
                <Sidebar activePath="/app/dashboard" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-5 p-4 lg:p-7">
              <SpendingSummary />
              <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
                <ComparisonCard />
                <DistributionCard />
              </div>
            </div>
          </div>
          {!wide && (
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg to-transparent" />
          )}
        </div>
      </PreviewStore>
      <figcaption className="sr-only">Preview of the Subly dashboard with sample data</figcaption>
    </figure>
  );
}
