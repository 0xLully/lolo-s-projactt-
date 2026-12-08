import React from 'react';
import { Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { AdapterMode, EdgeHardwareProfile, Language, ScenarioMode } from '../types/ids';

interface WorkspaceToolbarProps {
  scenario: ScenarioMode;
  onSelectScenario: (scenario: ScenarioMode) => void;
  isStreaming: boolean;
  onToggleStream: () => void;
  onResetEnvironment: () => void;
  autoIsolate: boolean;
  onToggleAutoIsolate: () => void;
  hardware: EdgeHardwareProfile;
  onSelectHardware: (hw: EdgeHardwareProfile) => void;
  adapterMode: AdapterMode;
  lang: Language;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  scenario,
  onSelectScenario,
  isStreaming,
  onToggleStream,
  onResetEnvironment,
  autoIsolate,
  onToggleAutoIsolate,
  hardware,
  onSelectHardware,
  adapterMode,
  lang,
}) => {
  const t = COPY[lang].toolbar;

  const scenarios: { id: ScenarioMode; label: string }[] = [
    { id: 'normal', label: t.scenarios.normal },
    { id: 'zero-day-attack', label: t.scenarios.zeroDay },
    { id: 'device-isolated', label: t.scenarios.isolated },
  ];

  return (
    <div className="bg-[#FAF9F6] dark:bg-[#121316] border-b border-[#E5E7EB] dark:border-[#2A2D34] transition-colors">
      <div className="max-w-[1400px] mx-auto px-6 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Scenario Switcher */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] whitespace-nowrap">
            {t.demoScenario}
          </span>
          <div
            role="group"
            aria-label="Scenario switcher"
            className="inline-flex items-center p-0.5 bg-[#EFECE6] dark:bg-[#1A1C20] rounded-lg border border-[#E5E7EB] dark:border-[#2A2D34]"
          >
            {scenarios.map((item) => {
              const active = scenario === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScenario(item.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#262930] text-[#111827] dark:text-[#F3F4F6] shadow-2xs'
                      : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Secondary Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t.edgeTarget}
            value={hardware}
            onChange={(e) => onSelectHardware(e.target.value as EdgeHardwareProfile)}
            className="bg-[#FFFFFF] dark:bg-[#0B111C] border border-slate-200 dark:border-sky-400/20 rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 focus-visible:outline-none cursor-pointer"
          >
            <option value="raspberry-pi-4b">Raspberry Pi 4B</option>
            <option value="jetson-nano">NVIDIA Jetson Nano</option>
            <option value="siemens-iot2050">Siemens SIMATIC IOT2050 (Industrial)</option>
            <option value="cisco-ie3300">Cisco IE-3300 Edge Gateway</option>
            <option value="esp32-s3">ESP32-S3 Ultra-Low Power MCU</option>
          </select>

          <button
            type="button"
            onClick={onToggleAutoIsolate}
            aria-pressed={autoIsolate}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              autoIsolate
                ? 'bg-[#FFF7ED] dark:bg-[#2A1B12] border-[#FDBA74] dark:border-[#9A3412] text-[#9A3412] dark:text-[#FDBA74]'
                : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E7EB] dark:border-[#2A2D34] text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {t.autoIsolate}: {autoIsolate ? t.on : t.off}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleStream}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#E5E7EB] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F2EE] dark:hover:bg-[#23262C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isStreaming ? (
              <>
                <Pause className="w-3 h-3" aria-hidden="true" />
                <span>{t.pauseStream}</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>{t.startStream}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetEnvironment}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#E5E7EB] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F2EE] dark:hover:bg-[#23262C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{t.resetEnv}</span>
          </button>

          <span className="hidden xl:inline text-[11px] text-[#9CA3AF] dark:text-[#6B7280] ps-1 whitespace-nowrap">
            {adapterMode === 'simulated' ? t.simulatedEngine : t.fastApiLive}
          </span>
        </div>
      </div>
    </div>
  );
};
