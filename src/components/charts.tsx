"use client";

/**
 * Lightweight, dependency-free SVG charts. Built in-house (instead of pulling a
 * charting library) so the analytics dashboard stays fast and the bundle stays
 * small. Each chart is responsive via a viewBox and renders accessible labels.
 */
import { cn } from "@/utils/format";

export const CHART_COLORS = [
  "#3b65f0", // brand
  "#10b981", // trust
  "#8b5cf6", // violet
  "#f59e0b", // amber
  "#ec4899", // pink
  "#0ea5e9", // sky
];

/* ----------------------------- Donut chart ----------------------------- */

export interface DonutDatum {
  label: string;
  value: number;
}

export function DonutChart({ data, size = 180 }: { data: DonutDatum[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const stroke = size * 0.16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {data.map((d, i) => {
            const dash = (d.value / total) * circumference;
            const circle = (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={CHART_COLORS[i % CHART_COLORS.length]}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return circle;
          })}
        </g>
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          className="fill-ink-900 text-xl font-bold"
        >
          {total}
        </text>
        <text x="50%" y="60%" textAnchor="middle" className="fill-ink-400 text-[10px] font-medium uppercase tracking-wide">
          plans
        </text>
      </svg>

      <ul className="grid w-full grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-1">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-ink-700">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
              />
              {d.label}
            </span>
            <span className="font-semibold text-ink-900 tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ----------------------------- Bar chart ------------------------------- */

export interface BarDatum {
  label: string;
  value: number;
}

export function BarChart({
  data,
  unit = "",
  color = CHART_COLORS[0],
  height = 200,
}: {
  data: BarDatum[];
  unit?: string;
  color?: string;
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const width = 480;
  const padBottom = 40;
  const padTop = 16;
  const chartH = height - padBottom - padTop;
  const slot = width / data.length;
  const barW = Math.min(48, slot * 0.55);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <line
          key={t}
          x1={0}
          x2={width}
          y1={padTop + chartH * (1 - t)}
          y2={padTop + chartH * (1 - t)}
          className="stroke-slate-100"
          strokeWidth={1}
        />
      ))}
      {data.map((d, i) => {
        const h = (d.value / max) * chartH;
        const x = i * slot + (slot - barW) / 2;
        const y = padTop + chartH - h;
        return (
          <g key={d.label}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={6}
              fill={color}
              className="animate-draw-bar"
              style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
            />
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="fill-ink-700 text-[11px] font-bold">
              {d.value}
              {unit}
            </text>
            <text
              x={x + barW / 2}
              y={height - 14}
              textAnchor="middle"
              className="fill-ink-400 text-[11px]"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* --------------------------- Scatter plot ------------------------------ */

export interface ScatterPoint {
  x: number;
  y: number;
  label: string;
  colorIndex?: number;
}

export function ScatterChart({
  points,
  xLabel,
  yLabel,
  formatX = (n) => String(n),
  formatY = (n) => String(n),
  height = 280,
}: {
  points: ScatterPoint[];
  xLabel: string;
  yLabel: string;
  formatX?: (n: number) => string;
  formatY?: (n: number) => string;
  height?: number;
}) {
  const width = 520;
  const pad = { l: 56, r: 16, t: 16, b: 40 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMin = 0;
  const xMax = Math.max(...xs) * 1.1;
  const yMin = 0;
  const yMax = Math.max(...ys) * 1.1;

  const sx = (x: number) => pad.l + ((x - xMin) / (xMax - xMin || 1)) * innerW;
  const sy = (y: number) => pad.t + innerH - ((y - yMin) / (yMax - yMin || 1)) * innerH;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img">
      {/* gridlines + y labels */}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = pad.t + innerH * (1 - t);
        return (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} className="stroke-slate-100" />
            <text x={pad.l - 8} y={y + 4} textAnchor="end" className="fill-ink-400 text-[10px]">
              {formatY(yMin + (yMax - yMin) * t)}
            </text>
          </g>
        );
      })}
      {/* x labels */}
      {[0, 0.5, 1].map((t) => {
        const x = pad.l + innerW * t;
        return (
          <text key={t} x={x} y={height - 14} textAnchor="middle" className="fill-ink-400 text-[10px]">
            {formatX(xMin + (xMax - xMin) * t)}
          </text>
        );
      })}
      {/* axis titles */}
      <text x={pad.l + innerW / 2} y={height - 0} textAnchor="middle" className="fill-ink-500 text-[11px] font-semibold">
        {xLabel}
      </text>
      <text
        x={14}
        y={pad.t + innerH / 2}
        textAnchor="middle"
        transform={`rotate(-90 14 ${pad.t + innerH / 2})`}
        className="fill-ink-500 text-[11px] font-semibold"
      >
        {yLabel}
      </text>
      {/* points */}
      {points.map((p) => (
        <circle
          key={p.label}
          cx={sx(p.x)}
          cy={sy(p.y)}
          r={6}
          fill={CHART_COLORS[(p.colorIndex ?? 0) % CHART_COLORS.length]}
          fillOpacity={0.85}
          stroke="white"
          strokeWidth={1.5}
        >
          <title>
            {p.label}: {formatX(p.x)}, {formatY(p.y)}
          </title>
        </circle>
      ))}
    </svg>
  );
}

/* ------------------------------ Funnel --------------------------------- */

export interface FunnelStage {
  label: string;
  value: number;
}

/** Centred funnel — each stage's width scales to the top, with step conversion. */
export function FunnelChart({ stages }: { stages: FunnelStage[] }) {
  const top = stages[0]?.value || 1;
  return (
    <ol className="space-y-2.5">
      {stages.map((s, i) => {
        const pct = Math.round((s.value / top) * 100);
        const conv = i === 0 ? 100 : Math.round((s.value / (stages[i - 1].value || 1)) * 100);
        return (
          <li key={s.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-900">{s.label}</span>
              <span className="text-ink-500 tabular-nums">
                {s.value.toLocaleString("en-IN")} · {conv}%
              </span>
            </div>
            <div
              className="mx-auto flex h-9 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{
                width: `${Math.max(pct, 16)}%`,
                backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
              }}
            >
              {pct}%
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------ Ranked horizontal bars ----------------------- */

export interface RankRow {
  label: string;
  sub?: string;
  value: number;
  display: string;
}

export function RankedBars({
  rows,
  color = CHART_COLORS[1],
  className,
}: {
  rows: RankRow[];
  color?: string;
  className?: string;
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className={cn("space-y-3", className)}>
      {rows.map((r, i) => (
        <li key={r.label} className="flex items-center gap-3">
          <span className="w-4 shrink-0 text-right text-xs font-bold text-ink-400 tabular-nums">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-sm font-semibold text-ink-900">{r.label}</span>
              <span className="shrink-0 text-xs font-bold text-ink-700 tabular-nums">
                {r.display}
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{ width: `${(r.value / max) * 100}%`, backgroundColor: color }}
              />
            </div>
            {r.sub && <p className="mt-0.5 truncate text-[11px] text-ink-400">{r.sub}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
