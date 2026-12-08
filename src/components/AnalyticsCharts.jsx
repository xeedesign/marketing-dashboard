import React, { useState } from 'react';
import { hexWithAlpha } from '../utils/color';

/**
 * Interactive SVG dual-metric trend chart with hover tooltips in the client's brand color.
 */
export function TrendAreaChart({ data = [], brandColor = '#0D9488' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data.length) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl">
        No trend data available yet.
      </div>
    );
  }

  const width = 560;
  const height = 200;
  const padX = 32;
  const padY = 24;
  const maxVal = Math.max(...data.map((d) => d.visits), 10);

  const points = data.map((d, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * (width - padX * 2);
    const y = height - padY - (d.visits / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${
    height - padY
  } Z`;

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full overflow-x-auto">
      {activePoint && (
        <div
          className="mb-2 inline-flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-semibold shadow-md"
        >
          <span>{activePoint.label}</span>
          <span style={{ color: '#5EEAD4' }}>{activePoint.visits} sessions</span>
          <span className="text-emerald-300">{activePoint.conversions} conversions</span>
        </div>
      )}
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 min-w-[360px]">
        <defs>
          <linearGradient id="brandAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={brandColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={brandColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padY - t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#E2E8F0"
              strokeDasharray="4 4"
            />
          );
        })}

        <path d={areaPath} fill="url(#brandAreaGrad)" />
        <path d={linePath} fill="none" stroke={brandColor} strokeWidth="3" strokeLinecap="round" />

        {points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={idx}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <line
                  x1={p.x}
                  y1={padY}
                  x2={p.x}
                  y2={height - padY}
                  stroke={hexWithAlpha(brandColor, 0.35)}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4}
                fill="#FFFFFF"
                stroke={brandColor}
                strokeWidth={isHovered ? 3 : 2.5}
              />
              <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
              <text
                x={p.x}
                y={height - 4}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Amazon / Flipkart style 4-stage Conversion Funnel with drop-off %
 */
export function ConversionFunnel({ stages = [], brandColor = '#0D9488' }) {
  if (!stages.length) {
    return (
      <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
        No funnel data recorded yet.
      </div>
    );
  }

  const maxCount = Math.max(stages[0]?.count || 1, 1);

  return (
    <div className="space-y-4">
      {stages.map((stage, idx) => {
        const pctOfTop = Math.round((stage.count / maxCount) * 100);
        const prevCount = idx > 0 ? stages[idx - 1].count : stage.count;
        const stepConv = prevCount > 0 ? Math.round((stage.count / prevCount) * 100) : 100;
        const dropOff = idx > 0 ? 100 - stepConv : 0;

        return (
          <div key={stage.stage} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="font-semibold text-slate-800">{stage.stage}</span>
                {idx > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-semibold">
                    -{dropOff}% drop-off
                  </span>
                )}
              </div>
              <div className="font-bold text-slate-900">
                {stage.count.toLocaleString()}{' '}
                <span className="text-slate-400 font-normal">({pctOfTop}%)</span>
              </div>
            </div>
            <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(pctOfTop, 4)}%`,
                  backgroundColor:
                    idx === stages.length - 1
                      ? brandColor
                      : hexWithAlpha(brandColor, 0.88 - idx * 0.14),
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Traffic Channel Breakdown
 */
export function ChannelBreakdown({ channels = [], brandColor = '#0D9488' }) {
  if (!channels.length) {
    return (
      <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
        No channel breakdown available yet.
      </div>
    );
  }

  const totalVisits = Math.max(
    channels.reduce((s, c) => s + c.visits, 0),
    1
  );

  return (
    <div className="space-y-3.5">
      {channels.map((ch) => {
        const share = Math.round((ch.visits / totalVisits) * 100);
        const convRate = ch.visits > 0 ? ((ch.conversions / ch.visits) * 100).toFixed(1) : '0.0';
        return (
          <div key={ch.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">{ch.name}</span>
              <span className="text-slate-500">
                <strong className="text-slate-900">{ch.visits}</strong> visits ·{' '}
                <strong className="text-slate-900">{ch.conversions}</strong> conv ({convRate}%)
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${share}%`, backgroundColor: brandColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Industry Benchmark Comparison (Your Brand vs Category Top 10%)
 */
export function BenchmarkComparison({ scores = {}, brandColor = '#0D9488' }) {
  const rows = [
    { label: 'Google SEO Authority', current: scores?.seo ?? 0, benchmark: 88 },
    { label: 'Answer Engine (AEO)', current: scores?.aeo ?? 0, benchmark: 85 },
    { label: 'AI Search Visibility', current: scores?.aiVisibility ?? 0, benchmark: 90 },
  ];

  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const gap = Math.max(0, row.benchmark - row.current);
        return (
          <div key={row.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">{row.label}</span>
              <span className="text-slate-500">
                You: <strong className="text-slate-900">{row.current}</strong> vs Top 10%:{' '}
                <strong className="text-emerald-600">{row.benchmark}</strong>
                {gap > 0 && (
                  <span className="ml-1.5 text-rose-600 font-semibold">(-{gap} gap)</span>
                )}
              </span>
            </div>
            <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-slate-300/70"
                style={{ width: `${row.benchmark}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                style={{ width: `${row.current}%`, backgroundColor: brandColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
