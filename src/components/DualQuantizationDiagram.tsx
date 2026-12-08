import React, { useState } from 'react';
import { COPY } from '../i18n/translations';
import { EdgeHardwareProfile, Language } from '../types/ids';

interface DualQuantizationDiagramProps {
  hardware: EdgeHardwareProfile;
  lang: Language;
  isDark: boolean;
}

type PipelineStageId = 'ingest' | 'asae-l1' | 'quant-dnn' | 'quant-lime' | 'isolation';

const STAGE_DETAILS: Record<
  Language,
  Record<PipelineStageId, { title: string; summary: string; metrics: string }>
> = {
  en: {
    ingest: {
      title: '01. Local Traffic Capture (43 Initial Signals)',
      summary:
        'Network activity from Apex Corp Smart AC, Doors, Storage Units, and Cameras is summarized locally at the edge with zero cloud exposure.',
      metrics: '43 initial signals · 68.8 KB buffer · Private edge processing',
    },
    'asae-l1': {
      title: '02. Selecting the 20 Most Useful Signals (ASAE + L1)',
      summary:
        'Adversarial Sparse Autoencoder with L1 pruning drops 23 noisy signals, keeping only 20 high-value indicators.',
      metrics: '43 → 20 signals (-53.5%) · 8.0 KB lightweight input',
    },
    'quant-dnn': {
      title: '03A. Compressed Threat Detector (ASAE-DNN · INT8)',
      summary:
        'Quantization-Aware Training shrinks the detector from 14.80 MB to 3.85 MB while spotting unfamiliar zero-day threats.',
      metrics: '74% smaller model · 97.35% detection recall',
    },
    'quant-lime': {
      title: '03B. Fast Reason Explainer (Quantized LIME)',
      summary:
        'Tests 300 small local variations directly inside the compressed model, cutting explanation speed from 170–223 ms down to 88 ms.',
      metrics: '88 ms explanation speed · 92% explanation accuracy',
    },
    isolation: {
      title: '04. Isolate Device & Stop Threat Before Spreading',
      summary:
        'Disconnects the affected device immediately on the company gateway and logs the plain-language reasons for review.',
      metrics: 'Under 100 ms total response · Full decision audit log',
    },
  },
  ar: {
    ingest: {
      title: '٠١. مراقبة نشاط الشبكة محلياً (43 إشارة أولية)',
      summary:
        'تُقرأ بيانات المكيف الذكي والأبواب الإلكترونية ووحدة التخزين والكاميرات مباشرة داخل المنشأة دون إرسالها خارجياً.',
      metrics: '43 إشارة أولية · ذاكرة 68.8 KB · خصوصية محلية كاملة',
    },
    'asae-l1': {
      title: '٠٢. اختيار أهم 20 إشارة مفيدة (ASAE + L1)',
      summary:
        'تستبعد الخوارزمية 23 إشارة مكررة أو غير مؤثرة وتبقي فقط على أهم 20 إشارة دقيقة ومضغوطة.',
      metrics: '43 ← 20 إشارة (-53.5%) · حجم إدخال 8.0 KB',
    },
    'quant-dnn': {
      title: '٠٣ أ. كاشف التهديدات المضغوط (ASAE-DNN)',
      summary:
        'يقلّص ضغط النموذج حجمه من 14.80 MB إلى 3.85 MB ليرصد التهديدات الجديدة غير المعروفة بدقة رصد 97.35%.',
      metrics: 'حجم أصغر بـ 74% · دقة رصد 97.35%',
    },
    'quant-lime': {
      title: '٠٣ ب. توضيح سبب التنبيه بسرعة (Quantized LIME)',
      summary:
        'يعمل داخل النموذج المضغوط مباشرة، مما يسرّع توضيح السبب من 170–223 مللي ثانية إلى 88 مللي ثانية فقط.',
      metrics: 'سرعة التوضيح 88 مللي ثانية · دقة التفسير 92%',
    },
    isolation: {
      title: '٠٤. عزل الجهاز فوراً وإيقاف التهديد قبل انتشاره',
      summary:
        'يفصل الجهاز المتأثر عن شبكة الشركة تلقائياً أو يدوياً ويوثّق أسباب التنبيه في السجل الأمني.',
      metrics: 'استجابة تحت 100 مللي ثانية · توثيق واضح لكل قرار',
    },
  },
};

const HARDWARE_DIAGRAM_META: Record<EdgeHardwareProfile, { limeMs: string; badge: string }> = {
  'raspberry-pi-4b': { limeMs: '88', badge: 'TFLite INT8 · Pi 4B' },
  'jetson-nano': { limeMs: '74', badge: 'TensorRT INT8 · Jetson Nano' },
  'siemens-iot2050': { limeMs: '91', badge: 'ONNX INT8 · SIMATIC IOT2050' },
  'cisco-ie3300': { limeMs: '82', badge: 'ONNX INT8 · Cisco IE-3300' },
  'esp32-s3': { limeMs: '96', badge: 'TFLite Micro · ESP32-S3 MCU' },
};

export const DualQuantizationDiagram: React.FC<DualQuantizationDiagramProps> = ({
  hardware,
  lang,
  isDark,
}) => {
  const [activeStage, setActiveStage] = useState<PipelineStageId>('quant-lime');
  const hwMeta = HARDWARE_DIAGRAM_META[hardware] ?? HARDWARE_DIAGRAM_META['raspberry-pi-4b'];
  const limeMs = hwMeta.limeMs;
  const unitLabel = lang === 'ar' ? 'مللي ثانية' : 'ms';
  const t = COPY[lang].diagram;
  const detail = STAGE_DETAILS[lang][activeStage];

  const boxBg = isDark ? '#0D121A' : '#FFFFFF';
  const boxBorder = isDark ? '#1A212D' : '#CBD5E1';
  const activeBorder = isDark ? '#2DD4BF' : '#0F4C5C';
  const textMain = isDark ? '#E6EDF3' : '#0F172A';
  const textMuted = isDark ? '#7D8590' : '#475569';
  const accentText = isDark ? '#10B981' : '#047857';
  const dualZoneBg = isDark ? '#080B10' : '#F1F5F9';

  const svgLabels =
    lang === 'ar'
      ? {
          core: 'النواة المضغوطة والمسرّعة (INT8)',
          s1k: '01 · التقاط محلي',
          s1t: '43 إشارة شبكة',
          s1a: 'المكيف، الأبواب، التخزين',
          s1b: 'الكاميرا وعداد الطاقة',
          s2k: '02 · تنقية الإشارات',
          s2t: 'أهم 20 إشارة',
          s2a: 'تخفيض الأبعاد 53.5%',
          s2b: 'إدخال خفيف 8.0 KB',
          s3ak: '03 أ · الكاشف المضغوط',
          s3at: 'رصد التهديد غير المعروف',
          s3aa: 'أصغر بـ 74% · دقة 97.35%',
          s3bk: '03 ب · المفسّر المسرّع',
          s3bt: 'توضيح سبب التنبيه',
          s3ba: `${limeMs} مللي ثانية · دقة 92%`,
          s4k: '04 · حماية فورية',
          s4t: 'عزل الجهاز فوراً',
          s4a: 'إيقاف التهديد قبل انتشاره',
          s4b: 'وتوثيق السبب في السجل',
        }
      : {
          core: 'Dual-Quantized Edge Core (INT8)',
          s1k: '01 · Local Capture',
          s1t: '43 Flow Signals',
          s1a: 'AC, Doors, Storage,',
          s1b: 'Cameras & Power Meter',
          s2k: '02 · Signal Pruning',
          s2t: '20 Key Signals',
          s2a: '53.5% fewer dimensions',
          s2b: '8.0 KB compact input',
          s3ak: '03A · Compressed Detector',
          s3at: 'One-Class ASAE-DNN',
          s3aa: '74% smaller · 97.35% recall',
          s3bk: '03B · Fast Explainer Loop',
          s3bt: 'Quantized LIME (N=300)',
          s3ba: `${limeMs} ms speed · 92% accuracy`,
          s4k: '04 · Edge Protection',
          s4t: 'Isolate Device',
          s4a: 'Stop threat before spread',
          s4b: '& log clear explanation',
        };

  return (
    <section className="bg-white dark:bg-[#0D121A] border border-slate-200 dark:border-[#1A212D] rounded-md overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.title}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {t.subtitlePrefix}{' '}
            <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {limeMs} {unitLabel}
            </strong>{' '}
            {t.subtitleMid}{' '}
            <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">74%</strong>{' '}
            {t.subtitleEnd}
          </p>
        </div>

        <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {hwMeta.badge}
        </span>
      </div>

      <div
        dir="ltr"
        className="p-4 bg-slate-50 dark:bg-[#080B10] border-b border-slate-200 dark:border-slate-400/[0.14] overflow-x-auto"
      >
        <svg
          viewBox="0 0 920 215"
          className="w-full min-w-[720px] h-auto block select-none"
          role="img"
          aria-label={t.title}
        >
          <defs>
            <marker
              id="warm-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill={isDark ? '#6B7280' : '#9CA3AF'} />
            </marker>
          </defs>

          <line
            x1="158"
            y1="106"
            x2="196"
            y2="106"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.5"
            markerEnd="url(#warm-arrow)"
          />
          <path
            d="M 358 106 C 382 106, 382 54, 410 54"
            fill="none"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.5"
            markerEnd="url(#warm-arrow)"
          />
          <path
            d="M 358 106 C 382 106, 382 158, 410 158"
            fill="none"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.5"
            markerEnd="url(#warm-arrow)"
          />
          <line
            x1="538"
            y1="86"
            x2="538"
            y2="122"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.4"
            strokeDasharray="3 3"
            markerEnd="url(#warm-arrow)"
          />
          <path
            d="M 664 54 C 692 54, 692 106, 720 106"
            fill="none"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.5"
            markerEnd="url(#warm-arrow)"
          />
          <path
            d="M 664 158 C 692 158, 692 106, 720 106"
            fill="none"
            stroke={isDark ? '#4B5563' : '#9CA3AF'}
            strokeWidth="1.5"
            markerEnd="url(#warm-arrow)"
          />

          <rect
            x="396"
            y="10"
            width="284"
            height="194"
            rx="10"
            fill={dualZoneBg}
            stroke={boxBorder}
            strokeWidth="1.2"
            strokeDasharray="5 3"
          />
          <text
            x="538"
            y="200"
            textAnchor="middle"
            fill={textMuted}
            className={lang === 'ar' ? 'text-[13px] font-medium' : 'text-[10px] font-medium'}
          >
            {svgLabels.core}
          </text>

          {/* Stage 1 */}
          <g
            transform="translate(14, 62)"
            onClick={() => setActiveStage('ingest')}
            className="cursor-pointer"
          >
            <rect
              width="144"
              height="88"
              rx="8"
              fill={boxBg}
              stroke={activeStage === 'ingest' ? activeBorder : boxBorder}
              strokeWidth={activeStage === 'ingest' ? '1.8' : '1.1'}
            />
            <text
              x={lang === 'ar' ? 132 : 12}
              y="22"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12px] font-medium' : 'text-[9.5px] font-medium'}
            >
              {svgLabels.s1k}
            </text>
            <text
              x={lang === 'ar' ? 132 : 12}
              y="43"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMain}
              className={lang === 'ar' ? 'text-[15.5px] font-semibold' : 'text-[12px] font-semibold'}
            >
              {svgLabels.s1t}
            </text>
            <text
              x={lang === 'ar' ? 132 : 12}
              y="62"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12.5px]' : 'text-[10px]'}
            >
              {svgLabels.s1a}
            </text>
            <text
              x={lang === 'ar' ? 132 : 12}
              y="77"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12.5px]' : 'text-[10px]'}
            >
              {svgLabels.s1b}
            </text>
          </g>

          {/* Stage 2 */}
          <g
            transform="translate(202, 62)"
            onClick={() => setActiveStage('asae-l1')}
            className="cursor-pointer"
          >
            <rect
              width="156"
              height="88"
              rx="8"
              fill={boxBg}
              stroke={activeStage === 'asae-l1' ? activeBorder : boxBorder}
              strokeWidth={activeStage === 'asae-l1' ? '1.8' : '1.1'}
            />
            <text
              x={lang === 'ar' ? 144 : 12}
              y="22"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12px] font-medium' : 'text-[9.5px] font-medium'}
            >
              {svgLabels.s2k}
            </text>
            <text
              x={lang === 'ar' ? 144 : 12}
              y="43"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMain}
              className={lang === 'ar' ? 'text-[15.5px] font-semibold' : 'text-[12px] font-semibold'}
            >
              {svgLabels.s2t}
            </text>
            <text
              x={lang === 'ar' ? 144 : 12}
              y="62"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={accentText}
              className={lang === 'ar' ? 'text-[12.5px] font-medium' : 'text-[10px] font-medium'}
            >
              {svgLabels.s2a}
            </text>
            <text
              x={lang === 'ar' ? 144 : 12}
              y="77"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12.5px]' : 'text-[10px]'}
            >
              {svgLabels.s2b}
            </text>
          </g>

          {/* Stage 3A */}
          <g
            transform="translate(414, 22)"
            onClick={() => setActiveStage('quant-dnn')}
            className="cursor-pointer"
          >
            <rect
              width="250"
              height="64"
              rx="8"
              fill={boxBg}
              stroke={activeStage === 'quant-dnn' ? activeBorder : boxBorder}
              strokeWidth={activeStage === 'quant-dnn' ? '1.8' : '1.1'}
            />
            <text
              x={lang === 'ar' ? 238 : 12}
              y="20"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12px] font-medium' : 'text-[9.5px] font-medium'}
            >
              {svgLabels.s3ak}
            </text>
            <text
              x={lang === 'ar' ? 238 : 12}
              y="39"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMain}
              className={lang === 'ar' ? 'text-[15.5px] font-semibold' : 'text-[12px] font-semibold'}
            >
              {svgLabels.s3at}
            </text>
            <text
              x={lang === 'ar' ? 238 : 12}
              y="55"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={accentText}
              className={lang === 'ar' ? 'text-[12.5px] font-medium' : 'text-[10px] font-medium'}
            >
              {svgLabels.s3aa}
            </text>
          </g>

          {/* Stage 3B */}
          <g
            transform="translate(414, 124)"
            onClick={() => setActiveStage('quant-lime')}
            className="cursor-pointer"
          >
            <rect
              width="250"
              height="64"
              rx="8"
              fill={boxBg}
              stroke={activeStage === 'quant-lime' ? activeBorder : boxBorder}
              strokeWidth={activeStage === 'quant-lime' ? '1.8' : '1.1'}
            />
            <text
              x={lang === 'ar' ? 238 : 12}
              y="20"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMuted}
              className={lang === 'ar' ? 'text-[12px] font-medium' : 'text-[9.5px] font-medium'}
            >
              {svgLabels.s3bk}
            </text>
            <text
              x={lang === 'ar' ? 238 : 12}
              y="39"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={textMain}
              className={lang === 'ar' ? 'text-[15.5px] font-semibold' : 'text-[12px] font-semibold'}
            >
              {svgLabels.s3bt}
            </text>
            <text
              x={lang === 'ar' ? 238 : 12}
              y="55"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill={accentText}
              className={lang === 'ar' ? 'text-[12.5px] font-semibold' : 'text-[10px] font-semibold'}
            >
              {svgLabels.s3ba}
            </text>
          </g>

          {/* Stage 4 */}
          <g
            transform="translate(726, 62)"
            onClick={() => setActiveStage('isolation')}
            className="cursor-pointer"
          >
            <rect
              width="178"
              height="88"
              rx="8"
              fill={isDark ? '#262930' : '#111827'}
              stroke={activeStage === 'isolation' ? activeBorder : isDark ? '#374151' : '#111827'}
              strokeWidth="1.8"
            />
            <text
              x={lang === 'ar' ? 166 : 12}
              y="22"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill="#9CA3AF"
              className={lang === 'ar' ? 'text-[12px] font-medium' : 'text-[9.5px] font-medium'}
            >
              {svgLabels.s4k}
            </text>
            <text
              x={lang === 'ar' ? 166 : 12}
              y="43"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill="#FFFFFF"
              className={lang === 'ar' ? 'text-[15.5px] font-semibold' : 'text-[12px] font-semibold'}
            >
              {svgLabels.s4t}
            </text>
            <text
              x={lang === 'ar' ? 166 : 12}
              y="62"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill="#D1D5DB"
              className={lang === 'ar' ? 'text-[12.5px]' : 'text-[10px]'}
            >
              {svgLabels.s4a}
            </text>
            <text
              x={lang === 'ar' ? 166 : 12}
              y="77"
              textAnchor={lang === 'ar' ? 'end' : 'start'}
              fill="#34D399"
              className={lang === 'ar' ? 'text-[12.5px] font-medium' : 'text-[10px] font-medium'}
            >
              {svgLabels.s4b}
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Stage Explanation Bar */}
      <div className="px-6 py-4 bg-white dark:bg-[#111622] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {detail.title}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{detail.summary}</p>
        </div>
        <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 font-medium whitespace-nowrap shrink-0 tabular-nums">
          {detail.metrics}
        </div>
      </div>
    </section>
  );
};
