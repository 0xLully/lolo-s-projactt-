import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { AuditLogEntry, Language } from '../types/ids';

interface AuditLogViewProps {
  logs: AuditLogEntry[];
  lang: Language;
}

const ACTION_AR_MAP: Record<AuditLogEntry['action'], string> = {
  'Zero-Day Detected': 'تهديد جديد غير معروف (Zero-Day)',
  'Device Isolated': 'إيقاف وعزل التهديد فوراً',
  'Auto-Isolated': 'إيقاف وعزل تلقائي للتهديد',
  'Device Restored': 'إعادة المسار الطبيعي',
  'Environment Reset': 'إعادة ضبط البيئة',
};

export const AuditLogView: React.FC<AuditLogViewProps> = ({ logs, lang }) => {
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const t = COPY[lang].audit;

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((entry) => {
      if (actionFilter !== 'all' && entry.action !== actionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.deviceName.toLowerCase().includes(q) ||
        entry.deviceNameAr.toLowerCase().includes(q) ||
        entry.deviceIp.toLowerCase().includes(q) ||
        entry.rationale.toLowerCase().includes(q) ||
        entry.rationaleAr.toLowerCase().includes(q) ||
        entry.topFeaturesSummary.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [logs, query, actionFilter]);

  const handleExportCsv = () => {
    const header = [
      'Timestamp',
      'Device',
      'IP',
      'Action',
      'Trigger',
      'Anomaly Score',
      'XAI Latency (ms)',
      'Top Features',
      'Rationale',
    ];
    const rows = filteredLogs.map((l) => [
      l.timestamp,
      lang === 'ar' ? l.deviceNameAr : l.deviceName,
      l.deviceIp,
      l.action,
      l.triggerSource,
      l.anomalyScore.toFixed(2),
      String(l.xaiLatencyMs),
      l.topFeaturesSummary.join('; '),
      `"${(lang === 'ar' ? l.rationaleAr : l.rationale).replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `morqab-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-[#0A0E17] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.exportCsv}</span>
        </button>
      </div>

      <div className="px-6 py-3 bg-slate-50 dark:bg-[#0A0E17] border-b border-slate-200 dark:border-slate-400/[0.14] flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full ps-9 pe-3 py-1.5 text-xs bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0C2B36] dark:focus-visible:ring-emerald-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#111622] rounded-md border border-slate-200 dark:border-slate-400/[0.14]">
          {[
            { id: 'all', label: t.allEvents },
            { id: 'Zero-Day Detected', label: t.detections },
            { id: 'Device Isolated', label: t.manualIsolation },
            { id: 'Auto-Isolated', label: t.autoIsolation },
            { id: 'Device Restored', label: t.restored },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActionFilter(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                actionFilter === tab.id
                  ? 'bg-white dark:bg-[#0C2B36] text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">{t.empty}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-400/[0.14] text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0A0E17]">
                <th className="py-2.5 px-6 whitespace-nowrap">{t.colTime}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t.colNode}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t.colAction}</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-end">{t.colScore}</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-end">{t.colLatency}</th>
                <th className="py-2.5 px-6">{t.colRationale}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-400/[0.14] text-xs">
              {filteredLogs.map((entry) => {
                const isAlert = entry.action === 'Zero-Day Detected';
                const isIsolated =
                  entry.action === 'Device Isolated' || entry.action === 'Auto-Isolated';
                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 dark:hover:bg-[#0A0E17]/70 align-top transition-colors"
                  >
                    <td dir="ltr" className="py-3 px-6 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {entry.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {lang === 'ar' ? entry.deviceNameAr : entry.deviceName}
                      </div>
                      <div dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {entry.deviceIp}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          isAlert
                            ? 'text-amber-700 dark:text-amber-300'
                            : isIsolated
                            ? 'text-[#F43F5E]'
                            : 'text-[#10B981]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isAlert ? 'bg-amber-500' : isIsolated ? 'bg-[#F43F5E]' : 'bg-[#10B981]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{lang === 'ar' ? ACTION_AR_MAP[entry.action] : entry.action}</span>
                      </span>
                    </td>
                    <td dir="ltr" className="py-3 px-4 text-end font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {entry.anomalyScore.toFixed(2)}
                    </td>
                    <td dir="ltr" className="py-3 px-4 text-end font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {entry.xaiLatencyMs} {lang === 'ar' ? 'مللي ثانية' : 'ms'}
                    </td>
                    <td className="py-3 px-6 min-w-[280px]">
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {lang === 'ar' ? entry.rationaleAr : entry.rationale}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
