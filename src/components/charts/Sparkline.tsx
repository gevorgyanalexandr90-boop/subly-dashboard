interface SparklineProps {
  values: number[];
  label: string;
  className?: string;
}

const WIDTH = 120;
const HEIGHT = 36;
const PAD = 4;

/** Small stepped line: subscription costs jump, they do not glide. */
export function Sparkline({ values, label, className }: SparklineProps) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const x = (i: number) => PAD + (i / (values.length - 1)) * (WIDTH - PAD * 2);
  const y = (v: number) => HEIGHT - PAD - ((v - min) / range) * (HEIGHT - PAD * 2);
  const path = values.map((v, i) => (i === 0 ? `M${x(0)} ${y(v)}` : `H${x(i)}V${y(v)}`)).join('');
  const last = values.length - 1;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} role="img" aria-label={label} fill="none">
      <path d={path} stroke="var(--primary)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle
        cx={x(last)}
        cy={y(values[last])}
        r="3.5"
        fill="var(--secondary)"
        stroke="var(--surface)"
        strokeWidth="2"
      />
    </svg>
  );
}
