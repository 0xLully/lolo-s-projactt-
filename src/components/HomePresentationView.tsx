import React from 'react';
import {
  Activity,
  ArrowUpRight,
  Building2,
  Cpu,
  Map as MapIcon,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { ARCHITECTURE_TECH_GUIDES } from '../data/explainabilityGuides';
import {
  ConnectedVehicle,
  EnterpriseId,
  IoTDevice,
  Language,
} from '../types/ids';
import { ExplainabilityBulbPopover } from './ExplainabilityBulbPopover';
import { ActiveTab } from './TopBar';

interface HomePresentationViewProps {
  devices: IoTDevice[];
  vehicles?: ConnectedVehicle[];
  selectedEnterprise: EnterpriseId | 'all';
  lang: Language;
  onResetDemo?: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const HomePresentationView: React.FC<HomePresentationViewProps> = ({
  devices,
  vehicles = [],
  selectedEnterprise,
  lang,
  onResetDemo,
  onNavigateTab,
}) => {
  const t = COPY[lang].home;
  const nav = COPY[lang].nav;
  const statusCopy = COPY[lang].topology;
  const isAr = lang === 'ar';

  const safeCount = devices.filter((d) => d.status === 'normal').length;
  const alertCount = devices.filter((d) => d.status === 'alert').length;
  const isolatedCount = devices.filter((d) => d.status === 'isolated').length;

  return (
    <div className="space-y-6">
      {/* 1. Sovereign Cyber Command Hero + Operational Status Readout + 4-Metric Bar */}
      <section className="rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-gradient-to-br from-[#EEF4F6] via-[#F8FAFC] to-white dark:from-[#0C2B36] dark:via-[#0B1B26] dark:to-[#0A0E17] p-6 sm:p-8 space-y-6">
        {/* Operational Telemetry Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-400/[0.14] text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-700 dark:text-slate-200 font-medium tabular-nums">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <span>
                {isAr
                  ? `نطاق المراقبة: ${devices.length} منشأة حيوية — الرياض`
                  : `Monitoring Scope: ${devices.length} Critical Facilities — Riyadh`}
              </span>
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">|</span>
            <span className="font-mono text-[11px]">
              {isAr ? 'حالة المحرك: نشط (INT8)' : 'Engine State: Active (INT8)'}
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">|</span>
            <span dir="ltr" className="font-mono font-semibold text-[#0C2B36] dark:text-emerald-400">
              {isAr ? 'زمن الاستجابة: < 100 ms' : 'Response Latency: < 100 ms'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {safeCount} {t.safeCountLabel}
            </span>
            {alertCount > 0 && (
              <span className="font-semibold text-[#F43F5E]">
                {alertCount} {t.alertCountLabel}
              </span>
            )}
            {isolatedCount > 0 && (
              <span className="font-semibold text-rose-700 dark:text-rose-300">
                {isolatedCount} {t.isolatedCountLabel}
              </span>
            )}
            {onResetDemo && (alertCount > 0 || isolatedCount > 0 || selectedEnterprise !== 'all') && (
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 font-sans text-xs font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#111622] hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-slate-200 dark:border-slate-400/[0.14] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>{statusCopy.resetDemoAll}</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Title & Authoritative Summary */}
        <div className="space-y-2.5 max-w-4xl py-1">
          <div className="font-mono text-[11px] font-semibold tracking-wider uppercase text-[#0C2B36] dark:text-emerald-400">
            {t.eyebrow}
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-snug text-balance">
            {t.title}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
            {t.subtitle}
          </p>
        </div>

        {/* Unified 4-Metric Horizontal Measurement Bar */}
        <div className="rounded-md bg-white/95 dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-slate-400/[0.14]">
          <div className="px-5 py-4 flex flex-col justify-between gap-1">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.metricSpeedLabel}</div>
            <div dir="rtl" className="font-mono text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap text-slate-900 dark:text-white">
              {t.metricSpeedValue}
            </div>
            <div className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400 truncate">
              {t.metricSpeedNote}
            </div>
          </div>

          <div className="px-5 py-4 flex flex-col justify-between gap-1">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.metricFaithLabel}</div>
            <div dir="ltr" className="font-mono text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap text-slate-900 dark:text-white">
              {t.metricFaithValue}
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {t.metricFaithNote}
            </div>
          </div>

          <div className="px-5 py-4 flex flex-col justify-between gap-1">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.metricRecallLabel}</div>
            <div dir="ltr" className="font-mono text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap text-slate-900 dark:text-white">
              {t.metricRecallValue}
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {t.metricRecallNote}
            </div>
          </div>

          <div className="px-5 py-4 flex flex-col justify-between gap-1">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.metricSizeLabel}</div>
            <div dir="rtl" className="font-mono text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
              <bdi>{t.metricSizeValue}</bdi>
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {t.metricSizeNote}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Technical Architecture Matrix (Clean 2x2 Hairline Dividers + Lightbulb Engineering Guides) */}
      <section className="rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] overflow-hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-400/[0.14]">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isAr
                ? 'البنية المعمارية للمحرك الطرفي'
                : 'Edge Engine Core Architecture'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {isAr
                ? 'المكونات الأساسية للكشف السلوكي، التكميم، والتفسير السببي الموضعي داخل عقدة الحافة.'
                : 'Core edge detection, INT8 compression, and local causal attribution modules.'}
            </p>
          </div>
          <div className="text-xs font-mono font-medium text-[#0C2B36] dark:text-emerald-400 whitespace-nowrap tabular-nums">
            {isAr ? '4 وحدات أساسية · عتبة العزل < 100 ms' : '4 Core Modules · Isolation < 100 ms'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 text-xs">
          {/* Pillar 1: ASAE + One-Class DNN */}
          <article className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-400/[0.14] md:border-e flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-slate-100">
                  <ShieldCheck className="w-4 h-4 text-[#0C2B36] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>ASAE + One-Class DNN</span>
                </div>
                <ExplainabilityBulbPopover
                  content={ARCHITECTURE_TECH_GUIDES['asae-ocdnn']}
                  lang={lang}
                />
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-[13px]">
                {isAr
                  ? 'يضغط أبعاد التدفق ويتعلّم بصمة التشغيل السليمة فقط، لرصد هجمات يوم-الصفر غير المسجلة فور تجاوز عتبة خطأ إعادة البناء.'
                  : 'Compresses flow telemetry and learns verified nominal device behavior to catch zero-day exploits via reconstruction error drift.'}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isAr ? 'معدل الرصد' : 'Recall Rate'}</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">97.35% · MSE 0.35</span>
            </div>
          </article>

          {/* Pillar 2: Optimized LIME */}
          <article className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-slate-100">
                  <Activity className="w-4 h-4 text-[#0C2B36] dark:text-sky-400 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'LIME المحسّن (بدل SHAP)' : 'Optimized LIME Attribution'}</span>
                </div>
                <ExplainabilityBulbPopover
                  content={ARCHITECTURE_TECH_GUIDES['optimized-lime']}
                  lang={lang}
                />
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-[13px]">
                {isAr
                  ? 'يستخرج السبب الجذري الموضعي للإنذار (مثل sttl و sbytes ومعدل الحزم) بسرعة تفوق خوارزميات الإسناد التقليدية.'
                  : 'Computes bounded local feature attributions (sttl, sbytes, packet cadence) with auditable forensic evidence per incident.'}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isAr ? 'دقة الإسناد السببي' : 'Causal Faithfulness'}</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">92% AUC</span>
            </div>
          </article>

          {/* Pillar 3: INT8 + Knowledge Distillation */}
          <article className="p-5 sm:p-6 border-b md:border-b-0 border-slate-200 dark:border-slate-400/[0.14] md:border-e flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-slate-100">
                  <Cpu className="w-4 h-4 text-[#0C2B36] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'INT8 + تقطير المعرفة' : 'INT8 + Knowledge Distillation'}</span>
                </div>
                <ExplainabilityBulbPopover
                  content={ARCHITECTURE_TECH_GUIDES['int8-distillation']}
                  lang={lang}
                />
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-[13px]">
                {isAr
                  ? 'يقلّص بصمة النموذج بنسبة 74% لتشغيل الاستدلال الكامل داخل بوابات الحافة الصناعية دون إرسال البيانات للسحابة.'
                  : 'Compresses teacher neural representations by 74% into integer INT8 runtime for sovereign execution on industrial gateways.'}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isAr ? 'حجم النموذج المضغوط' : 'Footprint Reduction'}</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">3.85 MB (-74%)</span>
            </div>
          </article>

          {/* Pillar 4: Conditional XAI */}
          <article className="p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-slate-100">
                  <RotateCcw className="w-4 h-4 text-[#0C2B36] dark:text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'التفعيل الشرطي (Conditional XAI)' : 'Conditional XAI Gating'}</span>
                </div>
                <ExplainabilityBulbPopover
                  content={ARCHITECTURE_TECH_GUIDES['conditional-xai']}
                  lang={lang}
                />
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-[13px]">
                {isAr
                  ? 'يفصل مسار الفحص المستمر عن وحدة التفسير العميقة، لتُستدعى لحظة الشذوذ فقط وتنفذ العزل في أقل من 100 مللي ثانية.'
                  : 'Gated execution triggers full forensic explanation and VLAN quarantine only on verified anomalies within sub-100ms budgets.'}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-400/[0.14] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isAr ? 'زمن دورة الاحتواء' : 'Containment Latency'}</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">88 ms (&lt; 100 ms)</span>
            </div>
          </article>
        </div>
      </section>

      {/* 3. Dedicated Operational Workspace Access Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('sectors')}
          className="text-start rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:border-[#0C2B36] dark:hover:border-slate-400/40 p-4 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Building2 className="w-4 h-4 text-[#0C2B36] dark:text-sky-400 shrink-0" aria-hidden="true" />
              <span>{nav.sectors}</span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr ? `${devices.length} أصل ومنشأة حيوية` : `${devices.length} critical infrastructure assets`}
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('map')}
          className="text-start rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:border-[#0C2B36] dark:hover:border-slate-400/40 p-4 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <MapIcon className="w-4 h-4 text-[#0C2B36] dark:text-sky-400 shrink-0" aria-hidden="true" />
              <span>{nav.map}</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr ? 'خريطة الرادار الميدانية لمدينة الرياض' : 'Tactical geospatial asset map'}
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('telemetry')}
          className="text-start rounded-md bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:border-[#0C2B36] dark:hover:border-slate-400/40 p-4 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Activity className="w-4 h-4 text-[#0C2B36] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{nav.telemetry}</span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr ? 'التدفق الحي ومؤشرات XAI العشرين' : 'Live telemetry & 20 XAI indicators'}
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
