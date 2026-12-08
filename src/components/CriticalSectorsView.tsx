import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  Factory,
  HeartPulse,
  Landmark,
  RotateCcw,
  ShieldOff,
  Zap,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { SECTOR_SECURITY_GUIDES } from '../data/explainabilityGuides';
import { EnterpriseId, IoTDevice, Language } from '../types/ids';
import { ExplainabilityBulbPopover } from './ExplainabilityBulbPopover';

interface CriticalSectorsViewProps {
  devices: IoTDevice[];
  selectedDeviceId: string;
  selectedEnterprise: EnterpriseId | 'all';
  lang: Language;
  isSimulating: boolean;
  onSelectEnterprise: (ent: EnterpriseId | 'all') => void;
  onSelectDevice: (deviceId: string) => void;
  onInspectTelemetry: (deviceId: string) => void;
  onSimulateAttack: (deviceId: string) => void;
  onIsolateDevice: (deviceId: string) => void;
  onRestoreDevice: (deviceId: string) => void;
}

type DomainGroupId = 'all' | 'financial' | 'energy' | 'healthcare' | 'infrastructure';

const ASSET_CODES: Record<string, string> = {
  'dev-kafd-gate': 'KAFD-GAT-01',
  'dev-kafd-hvac': 'KAFD-HVC-02',
  'dev-kafd-meter': 'KAFD-PWR-03',
  'dev-rajhi-fintech': 'BNK-GW-04',
  'dev-aramco-ops': 'ARM-OPS-01',
  'dev-aramco-gate': 'ARM-GAT-02',
  'dev-sabic-gw': 'SBC-GTW-01',
  'dev-sabic-sensor': 'SBC-PRS-02',
  'dev-habib-icu': 'HBB-WRD-01',
  'dev-habib-power': 'HBB-PWR-02',
  'dev-metro-gate': 'MTR-OLYA-01',
  'dev-metro-sensor': 'MTR-HOKM-02',
  'dev-metro-cam': 'MTR-HMR-03',
  'dev-metro-kafd-code': 'MTR-KFD-04',
  'dev-metro-salman': 'MTR-SLM-05',
  'dev-kingdom-tower': 'KNG-GAT-01',
  'dev-faisaliah-tower': 'FSL-SYS-02',
  'dev-stc-core': 'STC-MRS-03',
  'dev-gate-diplomatic': 'DQ-GAT-04',
  'dev-facility-storage': 'RYD-VLT-05',
  'dev-gw-riyadh': 'MRQ-HUB-00',
  'dev-abubakr-cam': 'RD-CAM-01',
  'dev-abubakr-sensor': 'RD-SNS-02',
  'dev-abubakr-meter': 'RD-SIG-03',
};

const ASSET_LATENCY_MS: Record<string, number> = {
  'dev-kafd-gate': 14,
  'dev-kafd-hvac': 18,
  'dev-kafd-meter': 16,
  'dev-rajhi-fintech': 19,
  'dev-aramco-ops': 22,
  'dev-aramco-gate': 15,
  'dev-sabic-gw': 17,
  'dev-sabic-sensor': 14,
  'dev-habib-icu': 16,
  'dev-habib-power': 15,
  'dev-metro-gate': 21,
  'dev-metro-sensor': 19,
  'dev-metro-cam': 24,
  'dev-metro-kafd-code': 17,
  'dev-metro-salman': 18,
  'dev-kingdom-tower': 16,
  'dev-faisaliah-tower': 19,
  'dev-stc-core': 23,
  'dev-gate-diplomatic': 14,
  'dev-facility-storage': 20,
  'dev-gw-riyadh': 12,
  'dev-abubakr-cam': 21,
  'dev-abubakr-sensor': 15,
  'dev-abubakr-meter': 16,
};

function getAssetCode(device: IoTDevice): string {
  if (ASSET_CODES[device.id]) return ASSET_CODES[device.id];
  return `EDGE-${device.id.slice(0, 6).toUpperCase()}`;
}

function getInferenceMs(device: IoTDevice): number {
  if (device.status === 'alert') return 88;
  if (device.status === 'isolated') return 26;
  return ASSET_LATENCY_MS[device.id] ?? 18;
}

interface DomainSpec {
  id: Exclude<DomainGroupId, 'all'>;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  guideKey: EnterpriseId;
  icon: React.FC<{ className?: string }>;
  matchDevice: (d: IoTDevice) => boolean;
}

const DOMAIN_GROUPS: DomainSpec[] = [
  {
    id: 'financial',
    titleAr: 'القطاع المالي والأبراج (كافد والمصارف)',
    titleEn: 'Financial & Business Towers (KAFD & Banking)',
    subtitleAr: 'بوابات الدخول الذكية، التكييف المركزي، عدادات الطاقة، وبوابات التقنية المالية.',
    subtitleEn: 'Smart tower access gates, district HVAC, energy meters, and banking edge gateways.',
    guideKey: 'kafd',
    icon: Building2,
    matchDevice: (d) => d.enterprise === 'kafd' || d.id === 'dev-rajhi-fintech',
  },
  {
    id: 'energy',
    titleAr: 'الطاقة والصناعة الوطنية (أرامكو السعودية وسابك)',
    titleEn: 'Energy & Heavy Industry (Saudi Aramco & SABIC)',
    subtitleAr: 'وحدات التحكم الصناعي، مستشعرات السلامة والضغط، وبوابات مرافق الطاقة.',
    subtitleEn: 'Industrial telemetry gateways, pressure safety sensors, and energy access gates.',
    guideKey: 'aramco-energy',
    icon: Factory,
    matchDevice: (d) => d.enterprise === 'aramco-energy' || d.enterprise === 'sabic',
  },
  {
    id: 'healthcare',
    titleAr: 'الرعاية الصحية الحرجة (مستشفى د. سليمان الحبيب)',
    titleEn: 'Critical Healthcare (Dr. Sulaiman Al Habib)',
    subtitleAr: 'مراقب بيئة العناية والأجنحة الذكية ومحطة الطاقة الاحتياطية للمستشفى.',
    subtitleEn: 'Smart ICU ward telemetry monitors and medical critical backup power metering.',
    guideKey: 'healthcare',
    icon: HeartPulse,
    matchDevice: (d) => d.enterprise === 'healthcare',
  },
  {
    id: 'infrastructure',
    titleAr: 'النقل، المعالم السيادية، والبوابات والاتصالات',
    titleEn: 'Transit, Sovereign Landmarks, Telecom & Gates',
    subtitleAr: 'قطار الرياض، برج المملكة، برج الفيصلية، مجمع STC، البوابات الدبلوماسية، ومحاور الطرق.',
    subtitleEn: 'Riyadh Metro, Kingdom Centre, Al Faisaliah Tower, STC campus, Diplomatic Gate & corridors.',
    guideKey: 'riyadh-gates',
    icon: Landmark,
    matchDevice: (d) =>
      d.enterprise === 'metro' ||
      d.enterprise === 'abu-bakr' ||
      (d.enterprise === 'riyadh-gates' && d.id !== 'dev-rajhi-fintech'),
  },
];

export const CriticalSectorsView: React.FC<CriticalSectorsViewProps> = ({
  devices,
  selectedDeviceId,
  selectedEnterprise,
  lang,
  isSimulating,
  onSelectEnterprise,
  onSelectDevice,
  onInspectTelemetry,
  onSimulateAttack,
  onIsolateDevice,
  onRestoreDevice,
}) => {
  const [domainFilter, setDomainFilter] = useState<DomainGroupId>('all');
  const isAr = lang === 'ar';
  const fleetCopy = COPY[lang].fleet;
  const statusCopy = COPY[lang].topology;

  const visibleDevicesByEnterprise = useMemo(() => {
    if (selectedEnterprise === 'all') return devices;
    return devices.filter((d) => d.enterprise === selectedEnterprise);
  }, [devices, selectedEnterprise]);

  const groupsToRender = useMemo(() => {
    return DOMAIN_GROUPS.filter((g) => domainFilter === 'all' || g.id === domainFilter)
      .map((g) => ({
        ...g,
        items: visibleDevicesByEnterprise.filter(g.matchDevice),
      }))
      .filter((g) => g.items.length > 0);
  }, [domainFilter, visibleDevicesByEnterprise]);

  const totalNormal = visibleDevicesByEnterprise.filter((d) => d.status === 'normal').length;
  const totalAlert = visibleDevicesByEnterprise.filter((d) => d.status === 'alert').length;
  const totalIsolated = visibleDevicesByEnterprise.filter((d) => d.status === 'isolated').length;

  return (
    <div className="space-y-6">
      {/* Page Header & Sector Controls */}
      <section className="rounded-md bg-white dark:bg-[#0D121A] border border-slate-200 dark:border-[#1A212D] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
              {isAr ? 'سجل الأصول الثابتة · الرياض' : 'CRITICAL INFRASTRUCTURE INVENTORY · RIYADH'}
            </div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? 'القطاعات والمنشآت الحرجة' : 'Critical Sectors & Infrastructure Assets'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isAr
                ? 'تصنيف المنشآت حسب القطاع الحرج مع مؤشرات الأصول، زمن الاستدلال الطرفي، وإجراءات العزل الفوري.'
                : 'Fixed infrastructure grouped by operational domain with asset IDs, edge latency, and VLAN isolation controls.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-md bg-slate-50 dark:bg-[#080B10] border border-slate-200 dark:border-slate-400/[0.14] px-4 py-2.5 text-xs font-mono tabular-nums">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {totalNormal} {isAr ? 'مستقر' : 'Nominal'}
            </span>
            {totalAlert > 0 && (
              <span className="font-semibold text-[#F43F5E]">
                {totalAlert} {isAr ? 'تنبيه حرج' : 'Alert'}
              </span>
            )}
            {totalIsolated > 0 && (
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                {totalIsolated} {isAr ? 'معزول' : 'Isolated'}
              </span>
            )}
            {selectedEnterprise !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectEnterprise('all')}
                className="font-sans text-xs font-medium text-[#0F4C5C] dark:text-emerald-400 underline underline-offset-4 cursor-pointer"
              >
                {fleetCopy.allEnterprises}
              </button>
            )}
          </div>
        </div>

        {/* Domain Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-400/[0.14]">
          {[
            { id: 'all' as DomainGroupId, ar: 'جميع القطاعات', en: 'All Domains' },
            { id: 'financial' as DomainGroupId, ar: 'المالية وكافد', en: 'Financial / KAFD' },
            { id: 'energy' as DomainGroupId, ar: 'الطاقة والصناعة', en: 'Energy & Industry' },
            { id: 'healthcare' as DomainGroupId, ar: 'الرعاية الصحية', en: 'Healthcare' },
            { id: 'infrastructure' as DomainGroupId, ar: 'النقل والمعالم والبوابات', en: 'Transit & Landmarks' },
          ].map((tab) => {
            const active = domainFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomainFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                    : 'bg-slate-50 dark:bg-[#0A0E17] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            );
          })}
        </div>
      </section>

      {/* Domain Tables */}
      {groupsToRender.map((group) => {
        const GroupIcon = group.icon;
        const hasGroupAlert = group.items.some((d) => d.status === 'alert');
        const hasGroupIsolated = group.items.some((d) => d.status === 'isolated');

        return (
          <section
            key={group.id}
            className="rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] overflow-hidden"
          >
            {/* Domain Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-400/[0.14] bg-slate-50/70 dark:bg-[#0A0E17] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="p-2 rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] text-[#0C2B36] dark:text-emerald-400 shrink-0">
                  <GroupIcon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      {isAr ? group.titleAr : group.titleEn}
                    </h2>
                    <ExplainabilityBulbPopover
                      content={SECTOR_SECURITY_GUIDES[group.guideKey]}
                      lang={lang}
                    />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {isAr ? group.subtitleAr : group.subtitleEn}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {group.items.length} {isAr ? 'أصول' : 'assets'}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                    hasGroupAlert
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-700 dark:text-rose-300'
                      : hasGroupIsolated
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {hasGroupAlert
                    ? statusCopy.statusAlert
                    : hasGroupIsolated
                    ? statusCopy.statusIsolated
                    : statusCopy.statusNormal}
                </span>
              </div>
            </div>

            {/* Structured Engineering Asset Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1A212D] text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-[#080B10]">
                    <th className="py-2.5 px-5 whitespace-nowrap">{isAr ? 'رمز الأصل' : 'Asset Code'}</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">{isAr ? 'المنشأة والطرفية' : 'Facility & Node'}</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">{isAr ? 'البروتوكول والعنوان' : 'Protocol / IP'}</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-end">{isAr ? 'التدفق' : 'Rate'}</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-end">{isAr ? 'زمن الاستدلال' : 'Latency'}</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">{isAr ? 'الحالة' : 'Status'}</th>
                    <th className="py-2.5 px-5 whitespace-nowrap text-end">{isAr ? 'إجراءات التحكم' : 'Controls'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#1A212D] text-xs">
                  {group.items.map((dev) => {
                    const isSelected = dev.id === selectedDeviceId;
                    const isAlert = dev.status === 'alert';
                    const isIsolated = dev.status === 'isolated';
                    const code = getAssetCode(dev);
                    const latencyMs = getInferenceMs(dev);

                    return (
                      <tr
                        key={dev.id}
                        onClick={() => onSelectDevice(dev.id)}
                        className={`transition-colors cursor-pointer ${
                          isAlert
                            ? 'bg-rose-500/[0.06] border-s-2 border-s-[#F43F5E]'
                            : isIsolated
                            ? 'bg-amber-500/[0.06] border-s-2 border-s-amber-500'
                            : isSelected
                            ? 'bg-slate-100/70 dark:bg-[#0F4C5C]/25'
                            : 'hover:bg-slate-50 dark:hover:bg-[#080B10]/70'
                        }`}
                      >
                        <td dir="ltr" className="py-3 px-5 font-mono text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] whitespace-nowrap">
                          {code}
                        </td>
                        <td className="py-3 px-4 min-w-[220px]">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {isAr ? dev.nameAr : dev.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {isAr ? dev.facilityZoneAr : dev.facilityZone}
                          </div>
                        </td>
                        <td dir="ltr" className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          <div>{dev.protocol}</div>
                          <div className="text-slate-400 dark:text-slate-500">{dev.ipAddress}</div>
                        </td>
                        <td dir="ltr" className="py-3 px-4 text-end font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {dev.packetRatePps} pps
                        </td>
                        <td dir="ltr" className="py-3 px-4 text-end font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                          {latencyMs} ms
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                              isAlert
                                ? 'text-[#F43F5E]'
                                : isIsolated
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isAlert
                                  ? 'bg-[#F43F5E]'
                                  : isIsolated
                                  ? 'bg-amber-500'
                                  : 'bg-[#10B981]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>
                              {isAlert
                                ? isAr
                                  ? 'شذوذ حرج'
                                  : 'Critical Alert'
                                : isIsolated
                                ? isAr
                                  ? 'معزول شبكياً'
                                  : 'Isolated'
                                : isAr
                                ? 'مستقر'
                                : 'Nominal'}
                            </span>
                          </span>
                        </td>
                        <td
                          className="py-3 px-5 whitespace-nowrap text-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onInspectTelemetry(dev.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors cursor-pointer"
                            >
                              <Activity className="w-3 h-3" aria-hidden="true" />
                              <span>{isAr ? 'التفسير' : 'XAI'}</span>
                            </button>

                            {isIsolated ? (
                              <button
                                type="button"
                                onClick={() => onRestoreDevice(dev.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 hover:bg-emerald-500/20 rounded-md transition-colors cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                <span>{fleetCopy.restoreAccess}</span>
                              </button>
                            ) : (
                              <>
                                {!isAlert && (
                                  <button
                                    type="button"
                                    disabled={isSimulating}
                                    onClick={() => onSimulateAttack(dev.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                                  >
                                    <Zap className="w-3 h-3" aria-hidden="true" />
                                    <span>{fleetCopy.testAttack}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onIsolateDevice(dev.id)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                                    isAlert
                                      ? 'text-rose-700 dark:text-rose-200 bg-rose-500/15 border border-rose-500/50 hover:bg-rose-500/25'
                                      : 'text-rose-700 dark:text-rose-300 bg-rose-500/10 border border-rose-500/35 hover:bg-rose-500/20'
                                  }`}
                                >
                                  <ShieldOff className="w-3 h-3" aria-hidden="true" />
                                  <span>{fleetCopy.isolate}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
};
