import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plug, Server } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { AdapterMode, EdgeAdapterConfig, IoTDevice, Language, XaiExplanation } from '../types/ids';

interface BackendHookViewProps {
  config: EdgeAdapterConfig;
  lang: Language;
  onUpdateConfig: (next: EdgeAdapterConfig) => void;
  sampleDevice: IoTDevice | null;
  sampleExplanation: XaiExplanation | null;
  onTestLiveEndpoint: (url: string) => Promise<{
    ok: boolean;
    source: 'fastapi' | 'mock';
    message: string;
  }>;
}

const SERVICE_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/telemetry?device_id=...',
    serviceCall: 'fetchTelemetry(deviceId)',
    description: 'Returns current IoT device states and sliding-window ASAE-DNN telemetry stream.',
    descriptionAr: 'يعيد حالة أجهزة IoT الحالية وتدفق قياسات كاشف ASAE-DNN.',
  },
  {
    method: 'POST',
    path: '/api/simulate',
    serviceCall: 'triggerSimulation(deviceId)',
    description: 'Injects synthetic zero-day attack flow into the 20-feature inference buffer.',
    descriptionAr: 'يحاكي تدفق هجوم يوم-صفر داخل مخزن الـ 20 ميزة.',
  },
  {
    method: 'GET',
    path: '/api/xai/:eventId?noise_epsilon=0.05',
    serviceCall: 'getXaiExplanation(eventId, eps)',
    description: 'Runs dual-quantized LIME explainer (<100 ms) and returns feature attributions.',
    descriptionAr: 'يشغّل مفسّر LIME المكمّم (<100 ms) ويعيد أوزان الميزات.',
  },
  {
    method: 'POST',
    path: '/api/devices/:id/isolate',
    serviceCall: 'isolateDevice(deviceId)',
    description: 'Applies VLAN quarantine rule on edge gateway and appends audit log.',
    descriptionAr: 'يطبق عزل VLAN على بوابة الحافة ويوثق القرار في السجل.',
  },
];

export const BackendHookView: React.FC<BackendHookViewProps> = ({
  config,
  lang,
  onUpdateConfig,
  sampleDevice,
  sampleExplanation,
  onTestLiveEndpoint,
}) => {
  const [endpointDraft, setEndpointDraft] = useState(config.endpointUrl);
  useEffect(() => {
    setEndpointDraft(config.endpointUrl);
  }, [config.endpointUrl]);
  const [tokenDraft, setTokenDraft] = useState(config.apiKeyHeader ?? '');
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    source: 'fastapi' | 'mock';
    message: string;
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const t = COPY[lang].adapter;

  const handleModeSwitch = (mode: AdapterMode) => {
    onUpdateConfig({
      ...config,
      mode,
      endpointUrl: endpointDraft,
      apiKeyHeader: tokenDraft || undefined,
    });
    setTestResult(null);
  };

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      ...config,
      endpointUrl: endpointDraft,
      apiKeyHeader: tokenDraft || undefined,
    });
    setIsTesting(true);
    try {
      const result = await onTestLiveEndpoint(endpointDraft);
      setTestResult(result);
    } catch {
      setTestResult({
        ok: false,
        source: 'mock',
        message: t.fallbackMsg,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const samplePayload = {
    eventId: sampleExplanation?.eventId ?? 'evt-zd-1042',
    deviceId: sampleDevice?.id ?? 'dev-abubakr-cam',
    decision: sampleExplanation?.decision ?? 'Normal Profile',
    anomalyScore: sampleExplanation?.anomalyScore ?? 0.13,
    latencyMs: sampleExplanation?.latencyMs ?? 88,
    faithfulnessAuc: sampleExplanation?.faithfulnessAuc ?? 92,
    topAttributions: (sampleExplanation?.attributions ?? []).slice(0, 4).map((a) => ({
      code: a.code,
      observedValue: a.observedValue,
      weight: a.weight,
    })),
  };

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-400/[0.14]">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              {t.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="Adapter source mode"
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#0A0E17] rounded-md border border-slate-200 dark:border-slate-400/[0.14]"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('simulated')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                config.mode === 'simulated'
                  ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.simMode}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('fastapi-remote')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                config.mode === 'fastapi-remote'
                  ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.apiMode}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveAndTest} className="lg:col-span-6 space-y-4">
            <div>
              <label
                htmlFor="api-endpoint"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                {t.urlLabel}
              </label>
              <input
                id="api-endpoint"
                type="url"
                dir="ltr"
                value={endpointDraft}
                onChange={(e) => setEndpointDraft(e.target.value)}
                placeholder="https://your-api.example.com"
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] rounded-md text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0C2B36] dark:focus-visible:ring-emerald-400"
              />
            </div>

            <div>
              <label
                htmlFor="api-token"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                {t.tokenLabel}
              </label>
              <input
                id="api-token"
                type="password"
                dir="ltr"
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
                placeholder={t.tokenPlaceholder}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] rounded-md text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0C2B36] dark:focus-visible:ring-emerald-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isTesting}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0C2B36] hover:bg-[#103846] dark:border dark:border-slate-400/25 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                <Plug className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isTesting ? t.testingBtn : t.testBtn}</span>
              </button>

              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.activeAdapterLabel}{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {config.mode === 'simulated' ? t.simAdapterName : t.apiAdapterName}
                </strong>
              </span>
            </div>

            {testResult && (
              <div
                role="status"
                className={`p-3.5 rounded-md border border-slate-200 dark:border-slate-400/[0.14] bg-slate-50 dark:bg-[#0A0E17] text-xs flex items-start gap-2.5 ${
                  testResult.ok ? 'border-s-2 border-s-[#10B981]' : 'border-s-2 border-s-slate-400'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5 text-[#10B981]"
                    aria-hidden="true"
                  />
                ) : (
                  <Server
                    className="w-4 h-4 shrink-0 mt-0.5 text-slate-500 dark:text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {testResult.source === 'fastapi'
                      ? 'FastAPI Connected'
                      : lang === 'ar'
                      ? 'وضع المحاكاة المدمج نشط'
                      : 'Built-in Mock Adapter Active'}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">{testResult.message}</div>
                </div>
              </div>
            )}
          </form>

          <div className="lg:col-span-6">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t.payloadPreview}
            </div>
            <pre
              dir="ltr"
              className="p-4 rounded-md bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] text-slate-200 text-[11px] font-mono overflow-x-auto leading-relaxed"
            >
              {JSON.stringify(samplePayload, null, 2)}
            </pre>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-400/[0.14]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.contractTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.contractSub}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-400/[0.14] text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0A0E17]">
                <th className="py-2.5 px-6">{t.colMethod}</th>
                <th className="py-2.5 px-4">{t.colPath}</th>
                <th className="py-2.5 px-4">{t.colFrontendCall}</th>
                <th className="py-2.5 px-6">{t.colBehavior}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-400/[0.14] text-xs">
              {SERVICE_ENDPOINTS.map((ep) => (
                <tr key={ep.path} className="hover:bg-slate-50 dark:hover:bg-[#0A0E17]/70 transition-colors">
                  <td className="py-3 px-6 font-mono font-semibold text-[#0C2B36] dark:text-emerald-400 whitespace-nowrap">
                    {ep.method}
                  </td>
                  <td
                    dir="ltr"
                    className="py-3 px-4 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap"
                  >
                    {ep.path}
                  </td>
                  <td
                    dir="ltr"
                    className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap"
                  >
                    {ep.serviceCall}
                  </td>
                  <td className="py-3 px-6 text-slate-600 dark:text-slate-300">
                    {lang === 'ar' ? ep.descriptionAr : ep.description}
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
