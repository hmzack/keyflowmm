import React, { useState } from 'react';
import { TimelinePoint } from '../types/typing';

interface WpmChartProps {
  timeline: TimelinePoint[];
  height?: number;
}

export const WpmChart: React.FC<WpmChartProps> = ({ timeline, height = 210 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!timeline || timeline.length < 2) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sm text-slate-400"
      >
        Complete a longer run (2+ seconds) to visualize WPM over time.
      </div>
    );
  }

  const width = 760;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxWpm = Math.max(
    40,
    Math.ceil(Math.max(...timeline.map((p) => Math.max(p.netWpm, p.rawWpm))) / 20) * 20
  );

  const getX = (idx: number) =>
    padL + (idx / Math.max(1, timeline.length - 1)) * innerW;
  const getY = (val: number) =>
    padT + innerH - Math.min(1, Math.max(0, val / maxWpm)) * innerH;

  const netPoints = timeline.map((p, idx) => `${getX(idx).toFixed(1)},${getY(p.netWpm).toFixed(1)}`);
  const rawPoints = timeline.map((p, idx) => `${getX(idx).toFixed(1)},${getY(p.rawWpm).toFixed(1)}`);

  const netLinePath = `M ${netPoints.join(' L ')}`;
  const rawLinePath = `M ${rawPoints.join(' L ')}`;
  const netAreaPath = `${netLinePath} L ${getX(timeline.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L ${padL},${(padT + innerH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxWpm * t));
  const xStep = Math.max(1, Math.ceil(timeline.length / 8));

  const hoveredPoint = hoveredIdx !== null ? timeline[hoveredIdx] : null;

  return (
    <div className="relative w-full select-none">
      {/* Legend */}
      <div className="flex items-center justify-between mb-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium">WPM &amp; Errors Over Time</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-amber-400 inline-block" /> Net WPM
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded border-t-2 border-dashed border-slate-400 inline-block" /> Raw WPM
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Errors
          </span>
        </div>
      </div>

      <div className="relative w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="netWpmFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-300/60 dark:text-slate-700/60"
                  strokeWidth={1}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* X-Axis Labels */}
          {timeline.map((p, idx) => {
            if (idx % xStep !== 0 && idx !== timeline.length - 1) return null;
            return (
              <text
                key={p.second}
                x={getX(idx)}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
              >
                {p.second}s
              </text>
            );
          })}

          {/* Area under Net WPM */}
          <path d={netAreaPath} fill="url(#netWpmFill)" />

          {/* Raw WPM dashed line */}
          <path
            d={rawLinePath}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={1.75}
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />

          {/* Net WPM solid amber line */}
          <path
            d={netLinePath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={2.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Error markers */}
          {timeline.map((p, idx) => {
            if (p.errors <= 0) return null;
            const cx = getX(idx);
            const cy = getY(p.netWpm);
            return (
              <g key={`err-${p.second}`}>
                <circle cx={cx} cy={cy} r={5} className="fill-rose-500/25" />
                <circle cx={cx} cy={cy} r={3} className="fill-rose-500" />
              </g>
            );
          })}

          {/* Hover vertical line + dot */}
          {hoveredIdx !== null && hoveredPoint && (
            <g>
              <line
                x1={getX(hoveredIdx)}
                y1={padT}
                x2={getX(hoveredIdx)}
                y2={padT + innerH}
                stroke="#f59e0b"
                strokeWidth={1}
                strokeDasharray="3 3"
                opacity={0.65}
              />
              <circle
                cx={getX(hoveredIdx)}
                cy={getY(hoveredPoint.netWpm)}
                r={5}
                fill="#f59e0b"
                stroke="#0f172a"
                strokeWidth={2}
              />
            </g>
          )}

          {/* Invisible hover columns for smooth inspection */}
          {timeline.map((p, idx) => {
            const colW = innerW / timeline.length;
            const x = getX(idx) - colW / 2;
            return (
              <rect
                key={`hit-${p.second}`}
                x={Math.max(padL, x)}
                y={padT}
                width={colW}
                height={innerH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        {hoveredIdx !== null && hoveredPoint && (
          <div
            className="pointer-events-none absolute top-3 right-3 rounded-lg bg-slate-900/95 text-slate-100 border border-slate-700 px-3 py-2 text-xs shadow-xl backdrop-blur"
          >
            <div className="font-mono text-slate-400 mb-1">Second {hoveredPoint.second}s</div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-amber-400 font-semibold">Net: {Math.round(hoveredPoint.netWpm)} WPM</span>
              <span className="text-slate-300">Raw: {Math.round(hoveredPoint.rawWpm)}</span>
            </div>
            {hoveredPoint.errors > 0 && (
              <div className="text-rose-400 font-medium mt-0.5">
                {hoveredPoint.errors} {hoveredPoint.errors === 1 ? 'error' : 'errors'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
