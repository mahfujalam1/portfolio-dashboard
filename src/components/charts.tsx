"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/* Chart tokens (validated reference palette, light surface) */
export const VIZ = {
  series: "#2a78d6",
  grid: "#e7e6e2",
  axis: "#8a8984",
  text: "#52514e",
  ink: "#0b0b0b",
  surface: "#ffffff",
};

const niceMax = (v: number) => {
  if (v <= 4) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
};

const shortDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

/** Single-series area/line chart over days with a crosshair tooltip. */
export function TimeSeriesChart({ data, label, height = 240 }: { data: { date: string; value: number }[]; label: string; height?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = { top: 12, right: 12, bottom: 28, left: 40 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const n = data.length;
  const x = (i: number) => pad.left + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => pad.top + h - (v / max) * h;

  const { line, area } = useMemo(() => {
    if (!n) return { line: "", area: "" };
    const pts = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`);
    return {
      line: `M${pts.join("L")}`,
      area: `M${x(0)},${pad.top + h}L${pts.join("L")}L${x(n - 1)},${pad.top + h}Z`,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, width, max]);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t * 100) / 100);
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 70))));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const i = Math.round(((px - pad.left) / w) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };

  const hv = hover != null ? data[hover] : null;

  return (
    <div ref={wrap} className="relative w-full select-none">
      <svg
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label} per day`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        className="block touch-none"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} stroke={VIZ.grid} strokeWidth={1} />
            <text x={pad.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill={VIZ.axis}>{t.toLocaleString()}</text>
          </g>
        ))}
        {data.map((d, i) =>
          (i % labelEvery === 0 && n - 1 - i >= labelEvery * 0.6) || i === n - 1 ? (
            <text key={d.date} x={x(i)} y={height - 8} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize={11} fill={VIZ.axis}>
              {shortDate(d.date)}
            </text>
          ) : null
        )}
        <path d={area} fill={VIZ.series} opacity={0.1} />
        <path d={line} fill="none" stroke={VIZ.series} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {hv && hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + h} stroke={VIZ.axis} strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hv.value)} r={5} fill={VIZ.series} stroke={VIZ.surface} strokeWidth={2} />
          </g>
        )}
      </svg>
      {hv && hover != null && (
        <div
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md"
          style={{ left: `${Math.min(92, Math.max(8, (x(hover) / width) * 100))}%` }}
        >
          <div className="text-slate-500">{shortDate(hv.date)}</div>
          <div className="font-semibold text-slate-900">{hv.value.toLocaleString()} {label.toLowerCase()}</div>
        </div>
      )}
    </div>
  );
}

/** Ranked list with thin horizontal bars (one hue — magnitude, not identity). */
export function BarList({ rows, empty = "No data yet", format }: { rows: { name: string; count: number }[]; empty?: string; format?: (name: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (!rows.length) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.name} title={`${r.name}: ${r.count.toLocaleString()}`}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-slate-700">{format ? format(r.name) : r.name}</span>
            <span className="tabular-nums font-medium text-slate-900">{r.count.toLocaleString()}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100">
            <div className="h-1.5 rounded-full" style={{ width: `${Math.max(2, (r.count / max) * 100)}%`, background: VIZ.series }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
