import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  FileText,
  Map as MapIcon,
  Pause,
  Play,
  Plug,
  RotateCcw,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import {
  EdgeAdapterConfig,
  EdgeHardwareProfile,
  EnterpriseId,
  IoTDevice,
  Language,
  ScenarioMode,
} from '../types/ids';
import { ActiveTab } from './TopBar';

export interface SidebarNavProps {
  activeTab?: ActiveTab;
  activeSection?: string;
  isOpen?: boolean;
  isMobileOpen?: boolean;
  lang?: Language;
  devices?: IoTDevice[];
  selectedEnterprise?: EnterpriseId | 'all';
  selectedRegion?: string;
  totalCount?: number;
  regionCounts?: Record<string, number>;
  scenario?: ScenarioMode;
  isStreaming?: boolean;
  autoIsolate?: boolean;
  hardware?: EdgeHardwareProfile;
  adapterConfig?: EdgeAdapterConfig;
  onCloseMobile?: () => void;
  onSelectTab?: (tab: ActiveTab) => void;
  onSelectSection?: (section: string) => void;
  onSelectEnterprise?: (ent: EnterpriseId | 'all') => void;
  onSelectRegion?: (region: string) => void;
  onSelectScenario?: (scenario: ScenarioMode) => void;
  onToggleStream?: () => void;
  onResetEnvironment?: () => void;
  onToggleAutoIsolate?: () => void;
  onSelectHardware?: (hw: EdgeHardwareProfile) => void;
  onTestExternalEndpoint?: (url: string) => Promise<{
    ok: boolean;
    source: 'fastapi' | 'mock';
    message: string;
  }>;
  onResetToLocalMode?: () => void;
}

const ENTERPRISE_KEYS: Array<{
  key: EnterpriseId | 'all';
  defaultCount: number;
}> = [
  { key: 'all', defaultCount: 24 },
  { key: 'kafd', defaultCount: 3 },
  { key: 'sabic', defaultCount: 2 },
  { key: 'aramco-energy', defaultCount: 2 },
  { key: 'healthcare', defaultCount: 2 },
  { key: 'abu-bakr', defaultCount: 3 },
  { key: 'metro', defaultCount: 5 },
  { key: 'riyadh-gates', defaultCount: 7 },
];

export function SidebarNav({
  activeTab,
  activeSection,
  isOpen = true,
  isMobileOpen = false,
  lang = 'ar',
  devices = [],
  selectedEnterprise,
  selectedRegion,
  totalCount,
  regionCounts = {},
  scenario = 'normal',
  isStreaming = true,
  autoIsolate = false,
  hardware = 'raspberry-pi-4b',
  adapterConfig = { mode: 'simulated', endpointUrl: '', pollIntervalMs: 1000 },
  onCloseMobile,
  onSelectTab,
  onSelectSection,
  onSelectEnterprise,
  onSelectRegion,
  onSelectScenario,
  onToggleStream,
  onResetEnvironment,
  onToggleAutoIsolate,
  onSelectHardware,
  onTestExternalEndpoint,
  onResetToLocalMode,
}: SidebarNavProps) {
  const t = COPY[lang];
  const currentTab: ActiveTab =
    activeTab ??
    ((activeSection === 'devices'
      ? 'telemetry'
      : activeSection === 'backend'
      ? 'adapter'
      : activeSection) as ActiveTab) ??
    'home';
  const currentEnterprise: EnterpriseId | 'all' =
    selectedEnterprise ?? ((selectedRegion as EnterpriseId | 'all') || 'all');

  const [riyadhOpen, setRiyadhOpen] = useState<boolean>(false);
  const [apiUrlDraft, setApiUrlDraft] = useState(adapterConfig.endpointUrl);
  const [isConnecting, setIsConnecting] = useState(false);
  const [didFallbackNotice, setDidFallbackNotice] = useState(false);

  useEffect(() => {
    setApiUrlDraft(adapterConfig.endpointUrl);
  }, [adapterConfig.endpointUrl]);

  const handleConnectExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onTestExternalEndpoint) return;
    setIsConnecting(true);
    try {
      const res = await onTestExternalEndpoint(apiUrlDraft);
      setDidFallbackNotice(!res.ok);
    } catch {
      setDidFallbackNotice(true);
    } finally {
      setIsConnecting(false);
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Shield },
    { id: 'sectors', label: t.nav.sectors, icon: Building2 },
    { id: 'map', label: t.nav.map, icon: MapIcon },
    { id: 'telemetry', label: t.nav.telemetry, icon: Activity },
    { id: 'audit', label: t.nav.audit, icon: FileText },
    { id: 'benchmark', label: t.nav.benchmark, icon: BarChart3 },
    { id: 'adapter', label: t.nav.adapter, icon: Plug },
  ];

  const scenarios: { id: ScenarioMode; label: string }[] = [
    { id: 'normal', label: t.toolbar.scenarios.normal },
    { id: 'zero-day-attack', label: t.toolbar.scenarios.zeroDay },
    { id: 'device-isolated', label: t.toolbar.scenarios.isolated },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between gap-6 p-4 overflow-y-auto bg-white dark:bg-[#0A0E17]">
      <div className="space-y-5">
        {/* Mobile Header Close */}
        <div className="flex lg:hidden items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-400/[0.14]">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {t.brand}
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.sidebar.closeMenu}
            className="p-1.5 rounded-md text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#111622] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="space-y-2">
          <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t.sidebar.navSection}
          </div>
          <nav aria-label={t.sidebar.navSection} className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab?.(item.id);
                    onSelectSection?.(item.id);
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs sm:text-[13px] font-medium rounded-md border transition-colors text-start cursor-pointer ${
                    isActive
                      ? 'bg-[#0C2B36] text-white border-[#0C2B36] border-s-2 border-s-[#10B981] dark:bg-[#111622] dark:text-white dark:border-slate-400/25 dark:border-s-2 dark:border-s-[#10B981] font-semibold'
                      : 'bg-transparent border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#111622]/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#10B981]' : 'text-slate-500 dark:text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Collapsible Riyadh Zone Filter Accordion (Closed by default) */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-400/[0.14]">
          <button
            type="button"
            onClick={() => setRiyadhOpen((v) => !v)}
            aria-expanded={riyadhOpen}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#111622] hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <span className="whitespace-nowrap">{t.sidebar.filterSection}</span>
            <span
              aria-hidden="true"
              className={`shrink-0 text-sm leading-none transition-transform duration-200 ${
                riyadhOpen ? 'rotate-180' : ''
              }`}
            >
              ▾
            </span>
          </button>

          {riyadhOpen && (
            <div className="mt-2 space-y-1 rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#111622] p-1.5">
              {ENTERPRISE_KEYS.map(({ key: entKey, defaultCount }) => {
                const isActive = currentEnterprise === entKey;
                const count =
                  entKey === 'all'
                    ? totalCount ?? (devices.length > 0 ? devices.length : defaultCount)
                    : regionCounts[entKey] ??
                      (devices.length > 0
                        ? devices.filter((d) => d.enterprise === entKey).length
                        : defaultCount);
                const hasAlert =
                  entKey === 'all'
                    ? devices.some((d) => d.status === 'alert')
                    : devices.some((d) => d.enterprise === entKey && d.status === 'alert');
                const label =
                  entKey === 'all' ? t.fleet.allEnterprises : t.fleet.enterprises[entKey];

                return (
                  <button
                    key={entKey}
                    type="button"
                    onClick={() => {
                      onSelectEnterprise?.(entKey);
                      onSelectRegion?.(entKey);
                      if (currentTab !== 'sectors' && currentTab !== 'map' && currentTab !== 'telemetry') {
                        onSelectTab?.('sectors');
                      }
                      onCloseMobile?.();
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs rounded-md border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0C2B36] dark:bg-[#0C2B36]/80 border-[#0C2B36] dark:border-emerald-500/40 text-white font-semibold'
                        : 'bg-white dark:bg-[#0A0E17] border-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      {hasAlert && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#F43F5E] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="whitespace-nowrap truncate">{label}</span>
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[11px] font-mono tabular-nums shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Operational Controls */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-400/[0.14] space-y-3">
          <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t.sidebar.opsSection}
          </div>

          {/* Scenario Switcher */}
          <div className="space-y-1.5">
            <div className="px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.toolbar.demoScenario}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {scenarios.map((item) => {
                const active = scenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectScenario?.(item.id)}
                    className={`w-full px-3 py-2 text-xs font-medium rounded-md border text-start transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0C2B36] dark:bg-[#0C2B36]/80 border-[#0C2B36] dark:border-emerald-500/40 text-white font-semibold'
                        : 'bg-slate-50 dark:bg-[#111622] border-slate-200 dark:border-slate-400/[0.14] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hardware Target */}
          <div className="space-y-1">
            <label
              htmlFor="sidebar-hardware"
              className="block px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              {t.toolbar.edgeTarget}
            </label>
            <select
              id="sidebar-hardware"
              value={hardware}
              onChange={(e) => onSelectHardware?.(e.target.value as EdgeHardwareProfile)}
              className="w-full bg-slate-50 dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md px-3 py-2 text-xs font-mono font-medium text-slate-900 dark:text-slate-100 focus-visible:outline-none cursor-pointer"
            >
              <option value="raspberry-pi-4b">Raspberry Pi 4B</option>
              <option value="jetson-nano">NVIDIA Jetson Nano</option>
              <option value="siemens-iot2050">Siemens SIMATIC IOT2050 (Industrial)</option>
              <option value="cisco-ie3300">Cisco IE-3300 Edge Gateway</option>
              <option value="esp32-s3">ESP32-S3 Ultra-Low Power MCU</option>
            </select>
          </div>

          {/* Auto-Isolate */}
          <button
            type="button"
            onClick={() => onToggleAutoIsolate?.()}
            aria-pressed={autoIsolate}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              autoIsolate
                ? 'bg-amber-500/10 border-amber-500/45 text-amber-800 dark:text-amber-300 font-semibold'
                : 'bg-slate-50 dark:bg-[#111622] border-slate-200 dark:border-slate-400/[0.14] text-slate-800 dark:text-slate-200'
            }`}
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.toolbar.autoIsolate}</span>
            </span>
            <span className="font-mono shrink-0">{autoIsolate ? t.toolbar.on : t.toolbar.off}</span>
          </button>

          {/* Stream & Reset */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleStream?.()}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#111622] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap cursor-pointer"
            >
              {isStreaming ? (
                <>
                  <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{t.toolbar.pauseStream}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#10B981] shrink-0" aria-hidden="true" />
                  <span>{t.toolbar.startStream}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onResetEnvironment?.()}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#111622] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{t.toolbar.resetEnv}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional External Server (API URL) with Safe Local Fallback */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] space-y-2">
        <form onSubmit={handleConnectExternal} className="space-y-1.5">
          <label
            htmlFor="sidebar-api-url"
            className="block px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
          >
            {t.adapter.sidebarTitle}
          </label>
          <input
            id="sidebar-api-url"
            type="url"
            dir="ltr"
            value={apiUrlDraft}
            onChange={(e) => {
              setApiUrlDraft(e.target.value);
              if (didFallbackNotice) setDidFallbackNotice(false);
            }}
            placeholder={t.adapter.sidebarPlaceholder}
            className="w-full px-2.5 py-1.5 text-[11px] font-mono bg-slate-50 dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0C2B36] dark:focus-visible:ring-emerald-400"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              disabled={isConnecting}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0C2B36] hover:bg-[#103846] dark:bg-[#0C2B36] dark:text-white dark:border dark:border-slate-400/25 dark:hover:bg-[#103846] disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plug className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{isConnecting ? t.adapter.sidebarTesting : t.adapter.sidebarApplyBtn}</span>
            </button>
            {adapterConfig.mode === 'fastapi-remote' && (
              <button
                type="button"
                onClick={() => {
                  setDidFallbackNotice(false);
                  onResetToLocalMode?.();
                }}
                className="px-2.5 py-1.5 text-[11px] font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.adapter.sidebarLocalBtn}
              </button>
            )}
          </div>
        </form>

        <div className="px-1 text-[11px] text-slate-500 dark:text-slate-400">
          {adapterConfig.mode === 'fastapi-remote'
            ? t.adapter.sidebarStatusRemote
            : didFallbackNotice
            ? t.adapter.sidebarStatusFallback
            : t.adapter.sidebarStatusLocal}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      {isOpen && (
        <aside
          aria-label={t.sidebar.navSection}
          className="hidden lg:block w-[292px] shrink-0 bg-white dark:bg-[#0A0E17] border-e border-slate-200 dark:border-slate-400/[0.14] transition-colors"
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
        </aside>
      )}

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label={t.sidebar.navSection}
            className="relative z-50 w-[300px] max-w-[85vw] h-full bg-white dark:bg-[#0A0E17] border-e border-slate-200 dark:border-slate-400/[0.14]"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default SidebarNav;
