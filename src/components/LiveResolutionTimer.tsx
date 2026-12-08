import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Timer } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { IncidentReport, Language, ResolutionFeedback } from '../types/ids';

interface LiveResolutionTimerProps {
  incidentReport?: IncidentReport | null;
  resolutionFeedback?: ResolutionFeedback | null;
  lang: Language;
  compact?: boolean;
}

export const LiveResolutionTimer: React.FC<LiveResolutionTimerProps> = ({
  incidentReport = null,
  resolutionFeedback = null,
  lang,
  compact = false,
}) => {
  const t = COPY[lang].home;
  const stage = incidentReport?.stage;
  const isDetected = stage === 'detected';
  const isIsolatedOrRestored =
    stage === 'isolated' ||
    stage === 'restored' ||
    resolutionFeedback?.kind === 'isolated' ||
    resolutionFeedback?.kind === 'restored';

  const rawTargetMs = isDetected
    ? incidentReport?.xaiLatencyMs ?? resolutionFeedback?.xaiLatencyMs ?? 42
    : incidentReport?.mitigationElapsedMs ?? resolutionFeedback?.elapsedMs ?? 36;

  const targetMs = Math.max(12, Math.min(97, Math.round(rawTargetMs)));

  const [displayMs, setDisplayMs] = useState<number>(
    isDetected || isIsolatedOrRestored ? targetMs : 0
  );

  useEffect(() => {
    if (!isDetected && !isIsolatedOrRestored) {
      setDisplayMs(0);
      return;
    }

    let rafId = 0;
    const startedAt = performance.now();
    const duration = isDetected ? 360 : 300;
    const finalVal = targetMs;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setDisplayMs(Math.round(finalVal * progress));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isDetected, isIsolatedOrRestored, targetMs, stage, incidentReport?.id]);

  return (
    <div
      className={`rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-white dark:bg-[#111622] transition-colors ${
        isDetected
          ? 'border-s-2 border-s-[#F43F5E]'
          : isIsolatedOrRestored
          ? 'border-s-2 border-s-[#10B981]'
          : ''
      } ${compact ? 'px-3 py-2.5' : 'p-4'} space-y-2`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
          {isDetected ? (
            <ShieldAlert className="w-4 h-4 text-[#F43F5E] shrink-0" aria-hidden="true" />
          ) : isIsolatedOrRestored ? (
            <CheckCircle2
              className="w-4 h-4 text-[#10B981] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <Timer className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
          )}
          <span>{t.timerTitle}</span>
        </div>

        <div dir="ltr" className="flex items-center gap-1.5 font-mono tabular-nums">
          <span
            className={`text-sm font-bold ${
              isDetected
                ? 'text-[#F43F5E]'
                : isIsolatedOrRestored
                ? 'text-[#10B981]'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {displayMs} ms
          </span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
            &lt; 100 ms
          </span>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        {isDetected ? t.timerRunningNote : isIsolatedOrRestored ? t.timerDoneNote : t.timerIdleNote}
      </p>
    </div>
  );
};
