import { cn } from "@/utils/format";
import { scoreTone } from "@/utils/score";

interface ScoreRingProps {
  score: number;
  /** Outer diameter in px. */
  size?: number;
  /** Stroke width in px. */
  stroke?: number;
  /** Caption under the number (default "Match"). */
  caption?: string;
  /** Accessible label (default "Match score N out of 100"). */
  label?: string;
  className?: string;
}

/**
 * Circular score gauge. Pure SVG, colour-banded via `scoreTone`, with the value
 * centred and a small caption beneath. Reused for match scores and the admin
 * accessibility/performance gauges.
 */
export function ScoreRing({
  score,
  size = 60,
  stroke = 5,
  caption = "Match",
  label,
  className,
}: ScoreRingProps) {
  const tone = scoreTone(score);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, score)) / 100);

  return (
    <div
      role="img"
      aria-label={label ?? `Match score ${score} out of 100`}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-slate-100"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("stroke-current transition-[stroke-dashoffset] duration-500", tone.ring)}
        />
      </svg>
      <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={cn("text-base font-extrabold tabular-nums", tone.text)}>
          {score}
        </span>
        <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-ink-400">
          {caption}
        </span>
      </div>
    </div>
  );
}

interface ScoreBarProps {
  label: string;
  value: number;
  className?: string;
}

/** Labelled progress bar for a single sub-score (used in the detail modal). */
export function ScoreBar({ label, value, className }: ScoreBarProps) {
  const tone = scoreTone(value);
  return (
    <div className={className}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-700">{label}</span>
        <span className={cn("font-bold tabular-nums", tone.text)}>{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn("h-full rounded-full bg-current transition-[width] duration-500", tone.ring)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
