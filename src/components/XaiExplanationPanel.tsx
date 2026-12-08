import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { IoTDevice, Language, TelemetryPoint, XaiExplanation } from '../types/ids';
import {
  ARCHITECTURE_TECH_GUIDES,
  getFeatureExplainabilityGuide,
} from '../data/explainabilityGuides';
import { ExplainabilityBulbPopover } from './ExplainabilityBulbPopover';
import { TelemetryStreamChart } from './TelemetryStreamChart';

interface XaiExplanationPanelProps {
  device: IoTDevice | null;
  explanation: XaiExplanation | null;
  stream: TelemetryPoint[];
  isStreaming: boolean;
  noiseEpsilon: number;
  lang: Language;
  isDark: boolean;
  onChangeNoiseEpsilon: (epsilon: number) => void;
  onIsolateDevice: (deviceId: string) => void;
  onRestoreDevice: (deviceId: string) => void;
  onOpenAuditLog: () => void;
  onOpenBenchmark: () => void;
  hideEmbeddedChart?: boolean;
}

const INDICATOR_SECURITY_RATIONALE: Record<string, { ar: string; en: string }> = {
  f01: {
    ar: 'الفكرة الأمنية: قفزات معدل الحزم تكشف محاولات الإغراق أو الاتصال المتكرر بخادم التحكم.',
    en: 'Security rationale: Sudden packet bursts flag flooding or C2 beaconing loops.',
  },
  f02: {
    ar: 'الفكرة الأمنية: ارتفاع العشوائية يشير لبيانات مشفّرة غير معتادة أو تسريب صامت.',
    en: 'Security rationale: High byte entropy exposes encrypted payloads or covert data exfiltration.',
  },
  f03: {
    ar: 'الفكرة الأمنية: انخفاض مدة بقاء الحزمة (TTL) يدل على إعادة توجيه أو تزوير مسار.',
    en: 'Security rationale: Abnormal TTL shifts reveal spoofed hops or unauthorized routing.',
  },
  f04: {
    ar: 'الفكرة الأمنية: كثرة طلبات SYN دون إكمال الاتصال علامة كلاسيكية لفحص المنافذ والهجوم.',
    en: 'Security rationale: Unanswered SYN spikes signal port scanning or half-open flood attacks.',
  },
  f05: {
    ar: 'الفكرة الأمنية: تباعد الفاصل الزمني يكشف برمجيات الفحص الآلي أو النبضات الدورية المشبوهة.',
    en: 'Security rationale: Irregular inter-arrival timing uncovers automated bots or beaconing.',
  },
  f06: {
    ar: 'الفكرة الأمنية: اتساع المنافذ المستهدفة يعني محاولة الانتشار الجانبي داخل الشبكة.',
    en: 'Security rationale: Expanding destination port spread indicates lateral reconnaissance.',
  },
};

const getIndicatorRationale = (featureId: string, code: string, lang: Language) => {
  const mapped = INDICATOR_SECURITY_RATIONALE[featureId];
  if (mapped) return mapped[lang];
  return lang === 'ar'
    ? `الفكرة الأمنية: يراقب المؤشر (${code}) سلوك الاتصال المحلي لرصد أي انحراف عن بصمة الجهاز الآمنة.`
    : `Security rationale: Tracks (${code}) against baseline device behavior to catch zero-day drift.`;
};

export const XaiExplanationPanel: React.FC<XaiExplanationPanelProps> = ({
  device,
  explanation,
  stream,
  isStreaming,
  noiseEpsilon,
  lang,
  isDark,
  onChangeNoiseEpsilon,
  onIsolateDevice,
  onRestoreDevice,
  onOpenAuditLog,
  onOpenBenchmark,
  hideEmbeddedChart = false,
}) => {
  const [showAll20, setShowAll20] = useState(false);
  const [juryOpen, setJuryOpen] = useState(false);
  const t = COPY[lang].xai;

  const isIntrusion =
    explanation?.decision === 'Zero-Day Intrusion' && device?.status === 'alert';
  const isIsolated = device?.status === 'isolated';

  const displayedAttributions = useMemo(() => {
    if (!explanation) return [];
    const list = isIntrusion
      ? [...explanation.attributions].sort((a, b) => b.weight - a.weight)
      : explanation.attributions;
    return showAll20 ? list : list.slice(0, 5);
  }, [explanation, isIntrusion, showAll20]);

  if (!device || !explanation) {
    return (
      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6 text-center text-sm text-slate-600 dark:text-slate-400">
        {t.selectPrompt}
      </section>
    );
  }

  const maxAbsWeight = Math.max(
    0.15,
    ...explanation.attributions.map((a) =>
      Math.max(Math.abs(a.weight), Math.abs(a.perturbedWeight ?? 0))
    )
  );

  const deviceTitle = lang === 'ar' ? device.nameAr : device.name;
  const zoneTitle = lang === 'ar' ? device.facilityZoneAr : device.facilityZone;
  const plainSummary = lang === 'ar' ? explanation.plainSummaryAr : explanation.plainSummary;

  const statusHeadline = isIsolated
    ? t.isolatedDecision
    : isIntrusion
    ? t.intrusionDecision
    : t.normalDecision;

  return (
    <section
      id="xai-explanation-section"
      className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md overflow-hidden flex flex-col"
    >
      {/* Top Status & Action Header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-400/[0.14] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider font-medium text-slate-500 dark:text-slate-400">
              {t.cardEyebrow}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h2
                className={`text-xl font-semibold ${
                  isIsolated
                    ? 'text-amber-700 dark:text-amber-300'
                    : isIntrusion
                    ? 'text-[#F43F5E]'
                    : 'text-[#10B981]'
                }`}
              >
                {statusHeadline}
              </h2>
              {isIntrusion && (
                <span className="px-1.5 py-0.5 rounded-md font-mono text-[11px] font-medium bg-rose-500/10 border border-rose-500/40 text-rose-700 dark:text-rose-300">
                  {t.zeroDayTag}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {deviceTitle} · {zoneTitle} ·{' '}
              <span dir="ltr" className="font-mono tabular-nums">
                {device.protocol} · {device.ipAddress}
              </span>
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1.5">
            {isIsolated ? (
              <button
                type="button"
                onClick={() => onRestoreDevice(device.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 hover:bg-emerald-500/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.restoreDevice}</span>
              </button>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onIsolateDevice(device.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isIntrusion
                        ? 'text-rose-700 dark:text-rose-200 bg-rose-500/15 border border-rose-500/50 hover:bg-rose-500/25'
                        : 'bg-[#0C2B36] hover:bg-[#103846] text-white border border-slate-400/20'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.isolateNow}</span>
                  </button>
                  {isIntrusion && (
                    <button
                      type="button"
                      onClick={() => onRestoreDevice(device.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.restoreDevice}</span>
                    </button>
                  )}
                </div>
                {isIntrusion && (
                  <span className="text-[11px] text-[#F43F5E]">
                    {t.isolateSubtext}
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Plain Human Narrative */}
        <div
          className={`p-4 rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#0A0E17] ${
            isIsolated
              ? 'border-s-2 border-s-amber-500'
              : isIntrusion
              ? 'border-s-2 border-s-[#F43F5E]'
              : 'border-s-2 border-s-[#10B981]'
          }`}
        >
          <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
            {isIsolated
              ? lang === 'ar'
                ? `تم تنفيذ احتواء فوري وعزل استباقي للطرفية المصابة «${deviceTitle}» وحظر مسار الهجوم بالكامل، مع جاهزية تحييد التهديد واستعادة التشغيل الآمن.`
                : `Immediate proactive isolation executed on ${deviceTitle} to block lateral movement. Ready to restore safe normal operations.`
              : plainSummary}
          </p>
        </div>

        {/* Calm Inline Metrics Strip */}
        <div className="grid grid-cols-3 gap-4 pt-1">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.latencyLabel}</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {explanation.latencyMs} {t.latencyUnit}
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{t.latencyTarget}</div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.faithfulnessLabel}</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {explanation.faithfulnessAuc}%
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {t.robustnessLabel}:{' '}
              {explanation.robustnessRating === 'High' ? t.robustHigh : t.robustMod}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.recallLabel}</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {explanation.modelRecallContext}%
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {lang === 'ar' ? 'نموذج أصغر بـ 74%' : '74% smaller model'}
            </div>
          </div>
        </div>
      </div>

      {/* Top Contributing Signals (Clean non-confusing rendering in Safe Mode & Alert Mode) */}
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.topFeaturesTitle}
              </h3>
              <ExplainabilityBulbPopover
                content={ARCHITECTURE_TECH_GUIDES['optimized-lime']}
                lang={lang}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.topFeaturesSub}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAll20((v) => !v)}
            className="text-xs font-medium text-sky-700 dark:text-sky-300 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showAll20 ? t.showTop5 : t.showAll20}
          </button>
        </div>

        <div className="space-y-4">
          {displayedAttributions.map((attr) => {
            const isDriver = isIntrusion && attr.weight > 0;
            const widthPct = isIntrusion
              ? isDriver
                ? Math.min(100, Math.round((Math.abs(attr.weight) / maxAbsWeight) * 100))
                : 12
              : isIsolated
              ? 16
              : Math.min(96, Math.max(68, Math.round((attr.weight / 0.25) * 90)));

            const pertPct = Math.min(
              100,
              Math.round((Math.abs(attr.perturbedWeight ?? attr.weight) / maxAbsWeight) * 100)
            );
            const featLabel = lang === 'ar' ? attr.labelAr : attr.label;
            const featDesc = lang === 'ar' ? attr.plainDescriptionAr : attr.plainDescription;
            const securityRationale = getIndicatorRationale(attr.featureId, attr.code, lang);

            return (
              <div key={attr.featureId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                    <span>{featLabel}</span>
                    <ExplainabilityBulbPopover
                      content={getFeatureExplainabilityGuide(
                        attr.featureId,
                        attr.code,
                        attr.labelAr,
                        attr.label
                      )}
                      lang={lang}
                    />
                  </span>
                  <div className="shrink-0 flex items-center gap-3 font-mono tabular-nums text-xs">
                    <span className="text-slate-600 dark:text-slate-400">
                      {isIsolated ? '0' : attr.observedValue} {attr.unit}
                    </span>
                    {isIntrusion ? (
                      isDriver ? (
                        <span className="font-semibold text-[#F43F5E]">
                          +{attr.weight.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-[#10B981]">
                          {lang === 'ar' ? 'طبيعي' : 'Normal'}
                        </span>
                      )
                    ) : isIsolated ? (
                      <span className="text-amber-700 dark:text-amber-300">
                        {lang === 'ar' ? 'معزول' : 'Halted'}
                      </span>
                    ) : (
                      <span className="text-[#10B981] font-medium">
                        {lang === 'ar' ? 'آمن' : 'Safe'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clean Single-Direction Signal Bar */}
                <div
                  dir="ltr"
                  className="h-2 bg-slate-200 dark:bg-[#0A0E17] rounded-sm overflow-hidden relative"
                >
                  <div
                    className={`h-full transition-all duration-200 ${
                      isDriver
                        ? 'bg-[#F43F5E]'
                        : isIsolated
                        ? 'bg-amber-500/70'
                        : 'bg-[#10B981]/85'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                  {isDriver && noiseEpsilon > 0 && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-slate-100"
                      style={{ left: `${pertPct}%` }}
                    />
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {featDesc}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {securityRationale}
                </p>
              </div>
            );
          })}
        </div>

        {/* Expandable Details: Noise Perturbation + Live Signal Chart */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-400/[0.14]">
          <button
            type="button"
            onClick={() => setJuryOpen((v) => !v)}
            className="w-full py-2 flex items-center justify-between gap-3 text-xs font-medium text-slate-900 dark:text-slate-100 hover:opacity-80 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{t.technicalDrawerTitle}</span>
            </span>
            {juryOpen ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {juryOpen && (
            <div className="mt-3 space-y-4">
              {/* Perturbation Stability Control */}
              <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] space-y-2.5">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t.technicalDrawerSub}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-900 dark:text-slate-100">
                    <span className="font-medium">{t.noiseLabel}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      ±{Math.round(noiseEpsilon * 100)}% ·{' '}
                      {lang === 'ar' ? 'التطابق' : 'Consistency'}{' '}
                      {Math.round(explanation.cosineStability * 100)}%
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="range"
                      aria-label="Noise perturbation epsilon"
                      min={0}
                      max={0.1}
                      step={0.01}
                      value={noiseEpsilon}
                      onChange={(e) => onChangeNoiseEpsilon(parseFloat(e.target.value))}
                      className="w-28 accent-[#0C2B36] dark:accent-emerald-400 cursor-pointer"
                    />
                    <div className="inline-flex items-center gap-1">
                      {[0, 0.02, 0.05, 0.1].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onChangeNoiseEpsilon(preset)}
                          className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                            Math.abs(noiseEpsilon - preset) < 0.005
                              ? 'bg-[#0C2B36] text-white border-[#0C2B36] dark:border-emerald-500/40'
                              : 'bg-white dark:bg-[#111622] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-400/[0.14]'
                          }`}
                        >
                          {Math.round(preset * 100)}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Embedded Compact Live Signal Chart */}
              {!hideEmbeddedChart && (
                <TelemetryStreamChart
                  stream={stream}
                  isStreaming={isStreaming}
                  selectedDeviceName={deviceTitle}
                  lang={lang}
                  isDark={isDark}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer links */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-[#F43F5E] inline-block" aria-hidden="true" />
              <span>{t.intrusionDriver}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-[#10B981] inline-block" aria-hidden="true" />
              <span>{t.normalSupport}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenBenchmark}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0C2B36] dark:text-emerald-400 hover:underline underline-offset-4 cursor-pointer"
            >
              <span>{t.viewBenchmark}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenAuditLog}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0C2B36] dark:text-emerald-400 hover:underline underline-offset-4 cursor-pointer"
            >
              <span>{t.viewAuditLog}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
