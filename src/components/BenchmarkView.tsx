import React, { useMemo, useState } from 'react';
import { COPY } from '../i18n/translations';
import { ASAE_L1_SELECTED_FEATURES } from '../services/idsService';
import { BenchmarkDataset, EdgeHardwareProfile, Language } from '../types/ids';
import { DualQuantizationDiagram } from './DualQuantizationDiagram';

interface BenchmarkViewProps {
  benchmark: BenchmarkDataset | null;
  hardware: EdgeHardwareProfile;
  lang: Language;
  isDark: boolean;
  onSelectHardware: (hw: EdgeHardwareProfile) => void;
}

const CATEGORY_AR_MAP: Record<string, string> = {
  all: 'جميع الإشارات (20)',
  'Flow Timing': 'توقيت الحزم',
  'Packet Dynamics': 'حركة وحجم البيانات',
  'Protocol Flags': 'علامات الاتصال',
  'Payload Entropy': 'تشتت وعشوائية المحتوى',
};

const HARDWARE_OPTIONS: Array<{ id: EdgeHardwareProfile; label: string }> = [
  { id: 'raspberry-pi-4b', label: 'Raspberry Pi 4B' },
  { id: 'jetson-nano', label: 'NVIDIA Jetson Nano' },
  { id: 'siemens-iot2050', label: 'Siemens SIMATIC IOT2050 (Industrial)' },
  { id: 'cisco-ie3300', label: 'Cisco IE-3300 Edge Gateway' },
  { id: 'esp32-s3', label: 'ESP32-S3 Ultra-Low Power MCU' },
];

const HARDWARE_SPEED_MAP: Record<EdgeHardwareProfile, { after: number; before: number; range: string }> = {
  'raspberry-pi-4b': { after: 88, before: 196, range: '170–223' },
  'jetson-nano': { after: 74, before: 174, range: '155–198' },
  'siemens-iot2050': { after: 91, before: 210, range: '185–238' },
  'cisco-ie3300': { after: 82, before: 188, range: '165–214' },
  'esp32-s3': { after: 96, before: 245, range: '215–275' },
};

export const BenchmarkView: React.FC<BenchmarkViewProps> = ({
  benchmark,
  hardware,
  lang,
  isDark,
  onSelectHardware,
}) => {
  const [featureCategory, setFeatureCategory] = useState<string>('all');
  const t = COPY[lang].benchmark;

  const filteredFeatures = useMemo(() => {
    if (featureCategory === 'all') return ASAE_L1_SELECTED_FEATURES;
    return ASAE_L1_SELECTED_FEATURES.filter((f) => f.category === featureCategory);
  }, [featureCategory]);

  if (!benchmark) {
    return (
      <div className="bg-white dark:bg-[#0D121A] border border-slate-200 dark:border-[#1A212D] rounded-md p-8 text-sm text-slate-600 dark:text-slate-400">
        Loading benchmark...
      </div>
    );
  }

  const totalBaselineMs = benchmark.perStageLatency.reduce((acc, s) => acc + s.baselineMs, 0);
  const totalQuantizedMs = benchmark.perStageLatency.reduce((acc, s) => acc + s.quantizedMs, 0);
  const hwSpeed = HARDWARE_SPEED_MAP[hardware] ?? HARDWARE_SPEED_MAP['raspberry-pi-4b'];
  const speedAfterMs = hwSpeed.after;
  const speedBeforeMs = hwSpeed.before;
  const unitMs = lang === 'ar' ? 'مللي ثانية' : 'ms';

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.title}</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {lang === 'ar' ? benchmark.hardwareSpecsAr : benchmark.hardwareSpecs}
          </p>
        </div>

        <div
          role="group"
          aria-label="Edge hardware benchmark profile"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#080B10] rounded-md border border-slate-200 dark:border-slate-400/[0.14]"
        >
          {HARDWARE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectHardware(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hardware === opt.id
                  ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white border border-slate-200 dark:border-emerald-500/40'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {opt.id === 'raspberry-pi-4b'
                ? t.piLabel
                : opt.id === 'jetson-nano'
                ? t.jetsonLabel
                : opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Clean, Uncluttered Before vs. After Visual Comparison */}
      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.beforeAfterTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t.beforeAfterSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Speed Comparison */}
          <div className="p-4 rounded-md bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.speedCompareTitle}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {speedAfterMs} {unitMs} vs. {hwSpeed.range} {unitMs}
              </span>
            </div>

            <div dir="ltr" className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{t.beforeTag}</span>
                  <span className="font-mono tabular-nums font-medium">
                    {speedBeforeMs} {unitMs}
                  </span>
                </div>
                <div className="h-3 rounded-sm bg-slate-200 dark:bg-[#111622] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-slate-400 dark:bg-slate-600"
                    style={{ width: '88%' }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-900 dark:text-slate-100">
                  <span className="font-medium">{t.afterTag}</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {speedAfterMs} {unitMs}
                  </span>
                </div>
                <div className="h-3 rounded-sm bg-slate-200 dark:bg-[#111622] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-[#10B981]"
                    style={{ width: `${Math.round((speedAfterMs / speedBeforeMs) * 88)}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">{t.speedGoalNote}</p>
          </div>

          {/* Model Memory Size Comparison */}
          <div className="p-4 rounded-md bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.sizeCompareTitle}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {lang === 'ar' ? 'أصغر بـ 74%' : '74% smaller'}
              </span>
            </div>

            <div dir="ltr" className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{t.beforeTag}</span>
                  <span className="font-mono tabular-nums font-medium">14.80 MB</span>
                </div>
                <div className="h-3 rounded-sm bg-slate-200 dark:bg-[#111622] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-slate-400 dark:bg-slate-600"
                    style={{ width: '92%' }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-900 dark:text-slate-100">
                  <span className="font-medium">{t.afterTag}</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    3.85 MB
                  </span>
                </div>
                <div className="h-3 rounded-sm bg-slate-200 dark:bg-[#111622] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-[#10B981]"
                    style={{ width: '24%' }}
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">{t.sizeGoalNote}</p>
          </div>
        </div>
      </section>

      <DualQuantizationDiagram hardware={hardware} lang={lang} isDark={isDark} />

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {benchmark.metrics.map((m) => (
          <article
            key={m.id}
            className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <h2 className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {lang === 'ar' ? m.labelAr : m.label}
              </h2>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500">
                    {t.quantizedLabel}
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {m.quantizedValue}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-[11px] text-slate-400 dark:text-slate-500">
                    {t.baselineLabel}
                  </div>
                  <div className="font-mono text-sm font-medium tabular-nums text-slate-500 dark:text-slate-400">
                    {m.baselineValue}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] space-y-1">
              <div className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {lang === 'ar' ? m.deltaSummaryAr : m.deltaSummary}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                {lang === 'ar' ? m.targetNoteAr : m.targetNote}
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-400/[0.14]">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.breakdownTitle}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.breakdownSub}
                </p>
              </div>
              <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                {t.totalLabel}:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {totalQuantizedMs} {unitMs}
                </strong>{' '}
                / {totalBaselineMs} {unitMs}
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {benchmark.perStageLatency.map((stage) => {
                const maxStageMs = Math.max(...benchmark.perStageLatency.map((s) => s.baselineMs));
                const basePct = (stage.baselineMs / maxStageMs) * 100;
                const quantPct = (stage.quantizedMs / maxStageMs) * 100;

                return (
                  <div key={stage.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {lang === 'ar' ? stage.stageAr : stage.stage}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-900 dark:text-slate-100">
                          {stage.quantizedMs} {unitMs}
                        </strong>{' '}
                        <span className="text-slate-400 dark:text-slate-500">
                          / {stage.baselineMs} {unitMs}
                        </span>
                      </span>
                    </div>

                    <div dir="ltr" className="space-y-1">
                      <div className="h-2 bg-slate-200 dark:bg-[#0A0E17] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-slate-400 dark:bg-slate-600 rounded-sm"
                          style={{ width: `${basePct}%` }}
                        />
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-[#0A0E17] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#10B981] rounded-sm"
                          style={{ width: `${quantPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-600 inline-block"
                aria-hidden="true"
              />
              <span>{t.baselineLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-xs bg-[#10B981] inline-block"
                aria-hidden="true"
              />
              <span>{t.quantizedLabel}</span>
            </span>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-200 dark:border-slate-400/[0.14]">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.compressionTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t.compressionSub}
              </p>
            </div>

            <div className="mt-4 divide-y divide-slate-200 dark:divide-[#1A212D]">
              {benchmark.featureReductionStages.map((item, idx) => (
                <div key={item.stage} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      0{idx + 1}. {lang === 'ar' ? item.stageAr : item.stage}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                      {item.featureCount} · {item.memoryKb.toFixed(1)} KB
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="mt-2 h-2 bg-slate-200 dark:bg-[#0A0E17] rounded-sm overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#0F4C5C] dark:bg-[#2DD4BF] rounded-sm"
                      style={{ width: `${(item.featureCount / 43) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? item.descriptionAr : item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] text-xs text-slate-600 dark:text-slate-300">
            {t.calibrationNote}
          </div>
        </section>
      </div>

      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.catalogTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t.catalogSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0A0E17] rounded-md border border-slate-200 dark:border-slate-400/[0.14]">
            {['all', 'Flow Timing', 'Packet Dynamics', 'Protocol Flags', 'Payload Entropy'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFeatureCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    featureCategory === cat
                      ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lang === 'ar' ? CATEGORY_AR_MAP[cat] ?? cat : cat === 'all' ? t.all20 : cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-400/[0.14] text-[11px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0A0E17]">
                <th className="py-2.5 px-6 whitespace-nowrap">{t.colFeature}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t.colKey}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t.colCategory}</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-end">{t.colBaseline}</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-end">{t.colImportance}</th>
                <th className="py-2.5 px-6">{t.colMeaning}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-400/[0.14] text-xs">
              {filteredFeatures.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-[#0A0E17]/70">
                  <td className="py-2.5 px-6 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {lang === 'ar' ? f.labelAr : f.label}
                  </td>
                  <td dir="ltr" className="py-2.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {f.code}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {lang === 'ar' ? CATEGORY_AR_MAP[f.category] ?? f.category : f.category}
                  </td>
                  <td dir="ltr" className="py-2.5 px-4 text-end font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {f.normalBaseline} {f.unit}
                  </td>
                  <td dir="ltr" className="py-2.5 px-4 text-end font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {f.l1RegularizationWeight.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-6 text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? f.plainDescriptionAr : f.plainDescription}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
