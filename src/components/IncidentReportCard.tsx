import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ShieldOff,
  Timer,
  X,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { IncidentReport, Language } from '../types/ids';
import { LiveResolutionTimer } from './LiveResolutionTimer';

interface IncidentReportCardProps {
  report: IncidentReport | null;
  lang: Language;
  compact?: boolean;
  onDismiss: () => void;
}

export const IncidentReportCard: React.FC<IncidentReportCardProps> = ({
  report,
  lang,
  compact = false,
  onDismiss,
}) => {
  if (!report) return null;

  const t = COPY[lang].incident;
  const deviceLabel = lang === 'ar' ? report.deviceNameAr : report.deviceName;
  const locationLabel = lang === 'ar' ? report.locationAr : report.locationEn;
  const attackLabel = lang === 'ar' ? report.attackTitleAr : report.attackTitleEn;
  const howOccurred = lang === 'ar' ? report.howOccurredAr : report.howOccurredEn;

  const isRestored = report.stage === 'restored';
  const isIsolated = report.stage === 'isolated' || report.stage === 'isolating';
  const isDetected = report.stage === 'detected';

  return (
    <section
      aria-label={t.reportTitle}
      className={`rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-white dark:bg-[#111622] border-s-2 transition-colors ${
        isDetected ? 'border-s-[#F43F5E]' : 'border-s-[#10B981]'
      } ${compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`p-2 rounded-md border shrink-0 ${
              isDetected
                ? 'bg-rose-500/10 border-rose-500/35 text-[#F43F5E]'
                : 'bg-emerald-500/10 border-emerald-500/35 text-[#10B981]'
            }`}
          >
            {isDetected ? (
              <AlertOctagon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.reportTitle}
              </h3>
              <span
                dir="ltr"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] font-semibold tabular-nums"
              >
                <Timer className="w-3 h-3" aria-hidden="true" />
                <span>
                  &lt; 100 ms ({report.mitigationElapsedMs} ms ·{' '}
                  {lang === 'ar'
                    ? `توضيح السبب ${report.xaiLatencyMs} مللي ثانية`
                    : `explained in ${report.xaiLatencyMs} ms`}
                  )
                </span>
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t.reportSub}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.dismissReport}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#0A0E17] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.dismissReport}</span>
        </button>
      </div>

      {/* Live Sub-100ms Resolution Timer */}
      <LiveResolutionTimer incidentReport={report} lang={lang} compact />

      {/* 3-Step Detection -> Isolation -> Normal Recovery Progress */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div
          className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
            isDetected
              ? 'bg-rose-500/10 border-rose-500/45 text-rose-700 dark:text-rose-300 font-semibold'
              : 'bg-slate-50 dark:bg-[#0A0E17] border-slate-200 dark:border-slate-400/[0.14] text-slate-900 dark:text-slate-100'
          }`}
        >
          <AlertOctagon
            className="w-3.5 h-3.5 shrink-0 text-[#F43F5E]"
            aria-hidden="true"
          />
          <span>{t.stageDetected}</span>
        </div>

        <div
          className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
            isIsolated
              ? 'bg-rose-500/10 border-rose-500/45 text-rose-700 dark:text-rose-300 font-semibold'
              : isRestored
              ? 'bg-slate-50 dark:bg-[#0A0E17] border-slate-200 dark:border-slate-400/[0.14] text-slate-900 dark:text-slate-100'
              : 'bg-slate-50/70 dark:bg-[#0A0E17]/70 border-slate-200 dark:border-slate-400/[0.14] text-slate-400 dark:text-slate-500'
          }`}
        >
          <ShieldOff
            className={`w-3.5 h-3.5 shrink-0 ${
              isIsolated || isRestored
                ? 'text-[#F43F5E]'
                : 'text-slate-400 dark:text-slate-500'
            }`}
            aria-hidden="true"
          />
          <span>{t.stageIsolated}</span>
        </div>

        <div
          className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
            isRestored
              ? 'bg-emerald-500/10 border-emerald-500/45 text-emerald-700 dark:text-emerald-300 font-semibold'
              : 'bg-slate-50/70 dark:bg-[#0A0E17]/70 border-slate-200 dark:border-slate-400/[0.14] text-slate-400 dark:text-slate-500'
          }`}
        >
          <CheckCircle2
            className={`w-3.5 h-3.5 shrink-0 ${
              isRestored ? 'text-[#10B981]' : 'text-slate-400 dark:text-slate-500'
            }`}
            aria-hidden="true"
          />
          <span>{t.stageRestored}</span>
        </div>
      </div>

      {/* Location + Attack Summary Grid */}
      <div className={`grid grid-cols-1 ${compact ? 'gap-2.5' : 'lg:grid-cols-2 gap-4'}`}>
        {/* Location & How Attack Occurred */}
        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
              <MapPin className="w-3.5 h-3.5 text-[#F43F5E] shrink-0" aria-hidden="true" />
              <span>{locationLabel}</span>
            </span>
            <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {report.deviceIp} · {report.detectedAt}
            </span>
          </div>

          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {deviceLabel} · <span className="text-[#F43F5E]">{attackLabel}</span>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {t.howOccurredLabel}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {howOccurred}
            </p>
          </div>
        </div>

        {/* XAI Indicators & Morqab Response */}
        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] space-y-2.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {t.xaiIndicatorsLabel}
          </div>

          <div className="space-y-1.5">
            {report.topIndicators.slice(0, 3).map((ind) => (
              <div
                key={ind.featureId}
                className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md px-2.5 py-2 space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {lang === 'ar' ? ind.labelAr : ind.label}
                  </span>
                  <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {ind.observedValue} {ind.unit} ({lang === 'ar' ? 'المعتاد' : 'usual'}{' '}
                    {ind.baselineValue}) ·{' '}
                    <strong className="text-[#F43F5E]">+{ind.weight.toFixed(2)}</strong>
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {lang === 'ar' ? ind.plainDescriptionAr : ind.plainDescription}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-1 border-t border-slate-200 dark:border-slate-400/[0.14] space-y-1">
            <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              {t.responseSummaryLabel}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {t.responseSummaryText}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
