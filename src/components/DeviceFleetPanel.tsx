import React, { useMemo } from 'react';
import { RotateCcw, ShieldOff, Zap } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { DeviceStatus, EnterpriseId, IoTDevice, Language } from '../types/ids';
import { DeviceIllustration } from './DeviceIllustration';

interface DeviceFleetPanelProps {
  devices: IoTDevice[];
  selectedDeviceId: string;
  selectedEnterprise: EnterpriseId | 'all';
  lang: Language;
  isDark: boolean;
  onSelectEnterprise: (enterprise: EnterpriseId | 'all') => void;
  onSelectDevice: (deviceId: string) => void;
  onSimulateDeviceAttack: (deviceId: string) => void;
  onIsolateDevice: (deviceId: string) => void;
  onRestoreDevice: (deviceId: string) => void;
}

const ENTERPRISE_ORDER: Array<EnterpriseId | 'all'> = [
  'all',
  'kafd',
  'sabic',
  'aramco-energy',
  'healthcare',
  'abu-bakr',
  'metro',
  'riyadh-gates',
];

export const DeviceFleetPanel: React.FC<DeviceFleetPanelProps> = ({
  devices,
  selectedDeviceId,
  selectedEnterprise,
  lang,
  isDark,
  onSelectEnterprise,
  onSelectDevice,
  onSimulateDeviceAttack,
  onIsolateDevice,
  onRestoreDevice,
}) => {
  const t = COPY[lang].fleet;
  const statusCopy = COPY[lang].topology;

  const filteredDevices = useMemo(() => {
    if (selectedEnterprise === 'all') return devices;
    return devices.filter((d) => d.enterprise === selectedEnterprise);
  }, [devices, selectedEnterprise]);

  const renderStatusText = (status: DeviceStatus) => {
    switch (status) {
      case 'normal':
        return (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            {statusCopy.statusNormal}
          </span>
        );
      case 'alert':
        return (
          <span className="text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
            {statusCopy.statusAlert}
          </span>
        );
      case 'isolated':
        return (
          <span className="text-xs font-medium text-rose-800 dark:text-rose-300 whitespace-nowrap">
            {statusCopy.statusIsolated}
          </span>
        );
    }
  };

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-1">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.title}</h2>
        <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {filteredDevices.length} / {devices.length} {t.monitoredNodes}
        </span>
      </div>

      {/* Smooth Enterprise / Facility Filter Bar */}
      <div
        role="tablist"
        aria-label={t.allEnterprises}
        className="flex flex-wrap items-center gap-1.5"
      >
        {ENTERPRISE_ORDER.map((entKey) => {
          const isActive = selectedEnterprise === entKey;
          const label = entKey === 'all' ? t.allEnterprises : t.enterprises[entKey];
          const hasAlert =
            entKey === 'all'
              ? devices.some((d) => d.status === 'alert')
              : devices.some((d) => d.enterprise === entKey && d.status === 'alert');

          return (
            <button
              key={entKey}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectEnterprise(entKey)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#0C2B36] text-white border-[#0C2B36] dark:bg-[#0C2B36] dark:border-emerald-500/40'
                  : 'bg-white dark:bg-[#111622] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-400/[0.14] hover:border-slate-300 dark:hover:border-slate-400/35 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {hasAlert && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#F43F5E]"
                  aria-hidden="true"
                />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredDevices.map((device) => {
          const isSelected = device.id === selectedDeviceId;
          const isAlert = device.status === 'alert';
          const isIsolated = device.status === 'isolated';
          const name = lang === 'ar' ? device.nameAr : device.name;
          const zone = lang === 'ar' ? device.facilityZoneAr : device.facilityZone;

          return (
            <div
              key={device.id}
              className={`rounded-md p-4 border bg-white dark:bg-[#0D121A] transition-colors flex flex-col justify-between gap-3.5 ${
                isAlert
                  ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-[#E11D48]'
                  : isIsolated
                  ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-amber-500'
                  : isSelected
                  ? 'border-[#0F4C5C] dark:border-[#2DD4BF]/50'
                  : 'border-slate-200 dark:border-[#1A212D] hover:border-slate-300 dark:hover:border-slate-400/30'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectDevice(device.id)}
                className="flex items-start gap-3 text-start w-full cursor-pointer focus-visible:outline-none"
              >
                <DeviceIllustration
                  category={device.category}
                  status={device.status}
                  size={42}
                  isDark={isDark}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                    {zone}
                  </p>
                  <p
                    dir="ltr"
                    className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate"
                  >
                    {device.protocol} · {device.ipAddress} · {device.packetRatePps} pps
                  </p>
                </div>
              </button>

              <div
                className="pt-2.5 border-t border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">{renderStatusText(device.status)}</div>

                {isIsolated ? (
                  <button
                    type="button"
                    onClick={() => onRestoreDevice(device.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 hover:bg-emerald-500/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>{t.restoreAccess}</span>
                  </button>
                ) : isAlert ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onIsolateDevice(device.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-200 bg-rose-500/15 border border-rose-500/50 hover:bg-rose-500/25 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShieldOff className="w-3 h-3" aria-hidden="true" />
                      <span>{t.isolate}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestoreDevice(device.id)}
                      title={t.restoreAccess}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>{t.restoreAccess}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSimulateDeviceAttack(device.id)}
                      title={lang === 'ar' ? device.defaultAttackTitleAr : device.defaultAttackTitle}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Zap className="w-3 h-3" aria-hidden="true" />
                      <span>{t.testAttack}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onIsolateDevice(device.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShieldOff className="w-3 h-3" aria-hidden="true" />
                      <span>{statusCopy.isolateThisDevice}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
