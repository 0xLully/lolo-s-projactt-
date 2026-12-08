import React, { useMemo, useState } from 'react';
import { COPY } from '../i18n/translations';
import { Language, TelemetryPoint } from '../types/ids';

interface TelemetryStreamChartProps {
  stream: TelemetryPoint[];
  isStreaming: boolean;
  selectedDeviceName: string;
  lang: Language;
  isDark: boolean;
}

type ChartMetric = 'reconstructionError' | 'packetRatePps' | 'byteEntropy';

export const TelemetryStreamChart: React.FC<TelemetryStreamChartProps> = ({
  stream,
  isStreaming,
  selectedDeviceName,
  lang,
  isDark,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('reconstructionError');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const t = COPY[lang].chart;

  const metricMeta = useMemo(
    () => ({
      reconstructionError: {
        label: t.asaeError,
        unit: 'MSE',
        maxDefault: 1.0,
        threshold: 0.35,
        format: (v: number) => v.toFixed(3),
      },
      packetRatePps: {
        label: t.packetRate,
        unit: 'pps',
        maxDefault: 800,
        threshold: undefined,
        format: (v: number) => `${Math.round(v)}`,
      },
      byteEntropy: {
        label: t.byteEntropy,
        unit: 'bits/B',
        maxDefault: 8.5,
        threshold: 6.2,
        format: (v: number) => v.toFixed(2),
      },
    }),
    [t]
  );

  const meta = metricMeta[metric];

  const chartDimensions = {
    width: 600,
    height: 170,
    padLeft: 42,
    padRight: 14,
    padTop: 16,
    padBottom: 24,
  };

  const plotW = chartDimensions.width - chartDimensions.padLeft - chartDimensions.padRight;
  const plotH = chartDimensions.height - chartDimensions.padTop - chartDimensions.padBottom;

  const { maxY, pathD, areaD, thresholdY, points } = useMemo(() => {
    const vals = stream.map((p) => p[metric]);
    const localMax = Math.max(meta.maxDefault, ...vals, meta.threshold ?? 0);
    const yCap = metric === 'packetRatePps' ? Math.ceil(localMax / 100) * 100 : localMax;

    const coords = stream.map((pt, idx) => {
      const x =
        chartDimensions.padLeft +
        (stream.length <= 1 ? 0 : (idx / (stream.length - 1)) * plotW);
      const ratio = Math.min(1, Math.max(0, pt[metric] / yCap));
      const y = chartDimensions.padTop + (1 - ratio) * plotH;
      return { x, y, pt };
    });

    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const area =
      coords.length > 0
        ? `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${(
            chartDimensions.padTop + plotH
          ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(
            chartDimensions.padTop + plotH
          ).toFixed(1)} Z`
        : '';

    const threshY =
      meta.threshold !== undefined
        ? chartDimensions.padTop + (1 - meta.threshold / yCap) * plotH
        : null;

    return {
      maxY: yCap,
      pathD: line,
      areaD: area,
      thresholdY: threshY,
      points: coords,
    };
  }, [stream, metric, meta, plotW, plotH, chartDimensions.padLeft, chartDimensions.padTop]);

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1] ?? null;

  const hasAttackInWindow = stream.some((p) => p.isAttackFrame);
  const gridLineColor = isDark ? 'rgba(56, 189, 248, 0.12)' : '#E2E8F0';
  const axisLabelColor = isDark ? '#94A3B8' : '#64748B';
  const lineStroke = hasAttackInWindow
    ? isDark
      ? '#F59E0B'
      : '#B45309'
    : isDark
    ? '#38BDF8'
    : '#0F172A';
  const areaFill = hasAttackInWindow
    ? 'rgba(245, 158, 11, 0.10)'
    : isDark
    ? 'rgba(56, 189, 248, 0.08)'
    : 'rgba(15, 23, 42, 0.05)';

  return (
    <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{t.title}</span>
          <span className="text-slate-500 dark:text-slate-400">
            · {isStreaming ? t.streaming : t.paused} · {selectedDeviceName}
          </span>
        </div>

        <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-[#0A0E17] rounded-md border border-slate-200 dark:border-slate-400/[0.14]">
          {(['reconstructionError', 'packetRatePps', 'byteEntropy'] as ChartMetric[]).map((key) => {
            const active = metric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMetric(key)}
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {metricMeta[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
        <span className="text-slate-600 dark:text-slate-400">
          {t.currentLabel}:{' '}
          <strong dir="ltr" className="font-mono text-slate-900 dark:text-slate-100">
            {activePoint ? meta.format(activePoint.pt[metric]) : '—'} {meta.unit}
          </strong>
        </span>
        <span className="text-slate-600 dark:text-slate-400">
          {t.sampleTime}:{' '}
          <strong dir="ltr" className="font-mono text-slate-900 dark:text-slate-100">
            {activePoint ? activePoint.pt.timestamp : '—'}
          </strong>
        </span>
      </div>

      <div dir="ltr" className="p-3">
        <svg
          viewBox={`0 0 ${chartDimensions.width} ${chartDimensions.height}`}
          className="w-full h-[160px] overflow-visible select-none cursor-crosshair"
          onMouseLeave={() => setHoveredIdx(null)}
          role="img"
          aria-label={`${meta.label} telemetry chart`}
        >
          {[0, 0.5, 1].map((frac) => {
            const y = chartDimensions.padTop + frac * plotH;
            const val = maxY * (1 - frac);
            return (
              <g key={frac}>
                <line
                  x1={chartDimensions.padLeft}
                  y1={y}
                  x2={chartDimensions.width - chartDimensions.padRight}
                  y2={y}
                  stroke={gridLineColor}
                  strokeWidth="1"
                />
                <text
                  x={chartDimensions.padLeft - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  fill={axisLabelColor}
                  className="text-[9.5px] font-mono tabular-nums"
                >
                  {metric === 'packetRatePps' ? Math.round(val) : val.toFixed(2)}
                </text>
              </g>
            );
          })}

          {thresholdY !== null && (
            <g>
              <line
                x1={chartDimensions.padLeft}
                y1={thresholdY}
                x2={chartDimensions.width - chartDimensions.padRight}
                y2={thresholdY}
                stroke={isDark ? '#F59E0B' : '#B45309'}
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <text
                x={chartDimensions.width - chartDimensions.padRight}
                y={thresholdY - 4}
                textAnchor="end"
                fill={isDark ? '#FCD34D' : '#92400E'}
                className="text-[9.5px] font-medium"
              >
                {t.threshold}
              </text>
            </g>
          )}

          {areaD && <path d={areaD} fill={areaFill} />}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke={lineStroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {points.map((p, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g key={p.pt.tick}>
                {(isHovered || idx === points.length - 1) && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 4 : 2.8}
                    fill={p.pt.isAttackFrame ? '#F59E0B' : lineStroke}
                    stroke={isDark ? '#080D16' : '#F8FAFC'}
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={p.x - plotW / Math.max(2, points.length * 2)}
                  y={chartDimensions.padTop}
                  width={plotW / Math.max(1, points.length - 1)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
