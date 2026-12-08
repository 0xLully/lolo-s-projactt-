import React from 'react';
import { AlertOctagon, RotateCcw, ShieldAlert, Timer } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { IoTDevice, Language, XaiExplanation } from '../types/ids';

interface AlertBannerProps {
  alertDevice: IoTDevice | null;
  explanation: XaiExplanation | null;
  lang: Language;
  isAutoLifecycleActive?: boolean;
  onInspectDevice: (deviceId: string) => void;
  onIsolateDevice: (deviceId: string) => void;
  onRestoreDevice?: (deviceId: string) => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  alertDevice,
  explanation,
  lang,
  isAutoLifecycleActive = false,
  onInspectDevice,
  onIsolateDevice,
  onRestoreDevice,
}) => {
  if (!alertDevice) {
    return null;
  }

  const t = COPY[lang].alertBanner;
  const incidentCopy = COPY[lang].incident;
  const statusAlertWord = COPY[lang].topology.statusAlert;
  const restoreLabel = COPY[lang].xai.restoreDevice;
  const deviceName = lang === 'ar' ? alertDevice.nameAr : alertDevice.name;
  const locationName =
    lang === 'ar'
      ? `${alertDevice.enterpriseNameAr} · ${alertDevice.facilityZoneAr}`
      : `${alertDevice.enterpriseName} · ${alertDevice.facilityZone}`;
  const attackLabel =
    lang === 'ar'
      ? alertDevice.attackPatternAr || 'ارتفاع غير معتاد في حركة الجهاز أو اتصالاته'
      : alertDevice.attackPattern || 'Unusual traffic spike or suspicious connection attempts';

  const latencyMs = explanation?.deviceId === alertDevice.id ? explanation.latencyMs : 88;

  return (
    <section
      aria-live="assertive"
      className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] border-s-2 border-s-[#F43F5E] text-slate-900 dark:text-slate-100 rounded-md px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 p-2 rounded-md bg-rose-500/10 border border-rose-500/30 text-[#F43F5E] shrink-0">
          <AlertOctagon className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {incidentCopy.redAlertTitlePrefix} {locationName}
            </h2>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/10 border border-rose-500/40 text-rose-700 dark:text-rose-300">
              {statusAlertWord}
            </span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] text-slate-700 dark:text-slate-300">
              {t.zeroDayTag}
            </span>
          </div>

          <div className="text-xs text-slate-700 dark:text-slate-300">
            {incidentCopy.deviceLabel}:{' '}
            <strong className="font-semibold text-slate-900 dark:text-white">{deviceName}</strong> (
            <span dir="ltr" className="font-mono text-slate-800 dark:text-slate-200">
              {alertDevice.ipAddress}
            </span>
            ) · {attackLabel}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span>
              {t.anomalyScore}:{' '}
              <strong dir="ltr" className="font-mono font-semibold text-[#F43F5E]">
                {alertDevice.anomalyScore.toFixed(2)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.xaiSpeedLabel}:{' '}
              <strong dir="ltr" className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {latencyMs} {lang === 'ar' ? 'مللي ثانية' : 'ms'}
              </strong>
            </span>
            {isAutoLifecycleActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-300">
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{incidentCopy.autoCycleRunning}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onInspectDevice(alertDevice.id)}
          className="px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0A0E17] hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-slate-200 dark:border-slate-400/[0.14] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.inspectXai}
        </button>
        <button
          type="button"
          onClick={() => onIsolateDevice(alertDevice.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/45 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.isolateNow}</span>
        </button>
        {onRestoreDevice && (
          <button
            type="button"
            onClick={() => onRestoreDevice(alertDevice.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0A0E17] hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-slate-200 dark:border-slate-400/[0.14] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{restoreLabel}</span>
          </button>
        )}
      </div>
    </section>
  );
};

