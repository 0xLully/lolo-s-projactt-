import React, { useState } from 'react';
import { Activity, Cpu, FileText, Gauge, Layers, Plug, ShieldCheck } from 'lucide-react';
import { ARCHITECTURE_TECH_GUIDES } from '../data/explainabilityGuides';
import {
  AuditLogEntry,
  BenchmarkDataset,
  EdgeAdapterConfig,
  EdgeHardwareProfile,
  IoTDevice,
  Language,
  XaiExplanation,
} from '../types/ids';
import { AuditLogView } from './AuditLogView';
import { BackendHookView } from './BackendHookView';
import { BenchmarkView } from './BenchmarkView';
import { DualQuantizationDiagram } from './DualQuantizationDiagram';
import { ExplainabilityBulbPopover } from './ExplainabilityBulbPopover';

interface TechArchitectureViewProps {
  benchmark: BenchmarkDataset | null;
  hardware: EdgeHardwareProfile;
  auditLogs: AuditLogEntry[];
  adapterConfig: EdgeAdapterConfig;
  sampleDevice: IoTDevice | null;
  sampleExplanation: XaiExplanation | null;
  lang: Language;
  isDark: boolean;
  onSelectHardware: (hw: EdgeHardwareProfile) => void;
  onUpdateConfig: (next: EdgeAdapterConfig) => void;
  onTestLiveEndpoint: (url: string) => Promise<{
    ok: boolean;
    source: 'fastapi' | 'mock';
    message: string;
  }>;
}

type ArchSubTab = 'pillars' | 'benchmarks' | 'audit' | 'bridge';

interface PillarSpec {
  id: 'asae-ocdnn' | 'optimized-lime' | 'int8-distillation' | 'conditional-xai';
  titleAr: string;
  titleEn: string;
  metricLabel: string;
  descAr: string;
  descEn: string;
  icon: React.FC<{ className?: string }>;
}

const CORE_PILLARS: PillarSpec[] = [
  {
    id: 'asae-ocdnn',
    titleAr: 'ASAE + One-Class DNN',
    titleEn: 'ASAE + One-Class DNN',
    metricLabel: '97.35% Recall',
    descAr:
      'شبكة ترميز ذاتي متفرقة تتعلم البصمة التشغيلية السليمة فقط وترصد هجمات Zero-Day دون أي توقيع مسبق.',
    descEn:
      'Asymmetric Sparse Autoencoder + One-Class DNN trained on benign baselines to spot unknown Zero-Day anomalies without signatures.',
    icon: Activity,
  },
  {
    id: 'optimized-lime',
    titleAr: 'مفسّر LIME المحسّن',
    titleEn: 'Optimized LIME',
    metricLabel: '92% AUC · 88 ms',
    descAr:
      'يعمل مباشرة داخل النموذج المكمّم لاستخراج أهم الميزات المسببة للإنذار بأقل من 100 مللي ثانية.',
    descEn:
      'Runs directly inside the quantized loop to extract root-cause traffic drivers in under 100 ms with 92% faithfulness AUC.',
    icon: Cpu,
  },
  {
    id: 'int8-distillation',
    titleAr: 'تكميم INT8 + تقطير المعرفة',
    titleEn: 'INT8 + Knowledge Distillation',
    metricLabel: '3.85 MB (-74%)',
    descAr:
      'ضغط مزدوج يخفض حجم النموذج بنسبة 74% ليعمل محلياً على بوابات الحافة الصناعية دون إرسال البيانات للسحابة.',
    descEn:
      'Dual compression trims footprint by 74% (14.8 MB → 3.85 MB) for private, on-premise inference on industrial edge gateways.',
    icon: Layers,
  },
  {
    id: 'conditional-xai',
    titleAr: 'التفعيل الشرطي + العزل الذاتي',
    titleEn: 'Conditional XAI & Isolation',
    metricLabel: '< 100 ms Action',
    descAr:
      'يستهلك 0 مللي ثانية تفسير أثناء السكون، ويُفعّل LIME وعزل VLAN الفوري لحظة تجاوز عتبة الخطأ.',
    descEn:
      'Zero XAI overhead on normal flows; triggers forensic attribution + local VLAN quarantine atomically when MSE crosses threshold.',
    icon: ShieldCheck,
  },
];

export const TechArchitectureView: React.FC<TechArchitectureViewProps> = ({
  benchmark,
  hardware,
  auditLogs,
  adapterConfig,
  sampleDevice,
  sampleExplanation,
  lang,
  isDark,
  onSelectHardware,
  onUpdateConfig,
  onTestLiveEndpoint,
}) => {
  const [subTab, setSubTab] = useState<ArchSubTab>('pillars');
  const isAr = lang === 'ar';

  const subTabs: Array<{
    id: ArchSubTab;
    ar: string;
    en: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'pillars', ar: 'الركائز الأربع والتكميم', en: '4 Core Pillars & Pipeline', icon: Layers },
    { id: 'benchmarks', ar: 'قياس العتاد والميزات', en: 'Hardware Benchmarks', icon: Gauge },
    { id: 'audit', ar: 'السجل الجنائي', en: 'Forensic Audit Log', icon: FileText },
    { id: 'bridge', ar: 'ربط الحافة الحي', en: 'Edge Bridge & API', icon: Plug },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Compact Header & Sub-Tab Bar */}
      <section className="border border-slate-200 dark:border-[#1A212D] bg-white dark:bg-[#0D121A] rounded-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#1A212D] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
              {isAr ? 'معمارية مُرقاب · INT8 & XAI' : 'MORQAB EDGE ARCHITECTURE · INT8 & XAI'}
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-[#E6EDF3] mt-0.5">
              {isAr
                ? 'البنية التقنية، التكميم المزدوج، وسجل التدقيق'
                : 'Technical Architecture, Benchmarks & Edge Bridge'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {subTabs.map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                      : 'bg-slate-50 dark:bg-[#080B10] text-slate-600 dark:text-[#7D8590] border-slate-200 dark:border-[#1A212D] hover:text-slate-900 dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAr ? tab.ar : tab.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {subTab === 'pillars' && (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-slate-200 dark:divide-[#1A212D]">
            {CORE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.id}
                  className={`p-5 bg-white dark:bg-[#0D121A] space-y-2 ${
                    idx >= 2 ? 'md:border-t md:border-slate-200 md:dark:border-[#1A212D]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-[#E6EDF3] truncate">
                        {isAr ? pillar.titleAr : pillar.titleEn}
                      </h2>
                      <ExplainabilityBulbPopover
                        content={ARCHITECTURE_TECH_GUIDES[pillar.id]}
                        lang={lang}
                      />
                    </div>
                    <span
                      dir="ltr"
                      className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-[#10B981] whitespace-nowrap shrink-0 tabular-nums"
                    >
                      {pillar.metricLabel}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-[#7D8590]">
                    {isAr ? pillar.descAr : pillar.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {subTab === 'pillars' && (
        <DualQuantizationDiagram hardware={hardware} lang={lang} isDark={isDark} />
      )}

      {subTab === 'benchmarks' && (
        <BenchmarkView
          benchmark={benchmark}
          hardware={hardware}
          lang={lang}
          isDark={isDark}
          onSelectHardware={onSelectHardware}
        />
      )}

      {subTab === 'audit' && <AuditLogView logs={auditLogs} lang={lang} />}

      {subTab === 'bridge' && (
        <BackendHookView
          config={adapterConfig}
          lang={lang}
          onUpdateConfig={onUpdateConfig}
          sampleDevice={sampleDevice}
          sampleExplanation={sampleExplanation}
          onTestLiveEndpoint={onTestLiveEndpoint}
        />
      )}
    </div>
  );
};
