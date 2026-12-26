import { motion } from 'framer-motion';
import { ServiceLogo } from '@/components/brand/ServiceLogo';
import { useI18n } from '@/i18n';
import { sumCharges } from '@/lib/analytics';
import { allChargesBetween } from '@/lib/billing';
import { endOfMonth, startOfMonth } from '@/lib/dates';
import { useApp } from '@/store/AppStore';

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MIN_GAP = 22;

/** Nudges neighboring angles apart until no two logos overlap, including across the top of the circle. */
function spreadApart(input: number[]): number[] {
  const angles = [...input];
  if (angles.length * MIN_GAP > 340) return angles;
  for (let round = 0; round < 60; round++) {
    angles.forEach((angle, i) => {
      const next = (i + 1) % angles.length;
      if (next === i) return;
      const gap = angles[next] + (next === 0 ? 360 : 0) - angle;
      if (gap < MIN_GAP) {
        const push = (MIN_GAP - gap) / 2;
        angles[i] -= push;
        angles[next] += push;
      }
    });
  }
  return angles;
}

/** One month drawn as a circle, with each payment at its day. */
export function BillingRing() {
  const { state, today, convert, money } = useApp();
  const { t, date } = useI18n();
  const last = endOfMonth(today);
  const days = last.getDate();
  const charges = allChargesBetween(state.subscriptions, startOfMonth(today), last, today);
  const progress = today.getDate() / days;

  const angles = spreadApart(charges.map((charge) => ((charge.date.getDate() - 1) / days) * 360));

  return (
    <div className="relative aspect-square w-full max-w-[30rem]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" fill="none" aria-hidden>
        <circle cx="50" cy="50" r={RADIUS} stroke="var(--line-strong)" strokeWidth="0.7" />
        <motion.circle
          cx="50"
          cy="50"
          r={RADIUS}
          stroke="var(--primary)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - progress) }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
        />
        {Array.from({ length: days }, (_, i) => {
          const a = (i / days) * 2 * Math.PI;
          return (
            <line
              key={i}
              x1={50 + 35 * Math.cos(a)}
              y1={50 + 35 * Math.sin(a)}
              x2={50 + 36.4 * Math.cos(a)}
              y2={50 + 36.4 * Math.sin(a)}
              stroke="var(--line-strong)"
              strokeWidth="0.4"
            />
          );
        })}
      </svg>
      {charges.map((charge, i) => {
        const a = ((angles[i] - 90) * Math.PI) / 180;
        return (
          <motion.span
            key={charge.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${50 + RADIUS * Math.cos(a)}%`, top: `${50 + RADIUS * Math.sin(a)}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.25 + i * 0.08 }}
          >
            <ServiceLogo service={charge.subscription} size="lg" />
          </motion.span>
        );
      })}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-muted">{date(today, 'monthYear')}</span>
        <span className="mt-1 text-[2.75rem] leading-none font-semibold tracking-[-0.04em]">
          {money(sumCharges(charges, convert))}
        </span>
        <span className="mt-2 text-muted">{t('auth.ringCaption', { count: charges.length })}</span>
      </div>
    </div>
  );
}
