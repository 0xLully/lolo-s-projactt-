import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe,
  Lock,
  MapPin,
  Pause,
  Play,
  ShieldAlert,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { DeviceStatus, EnterpriseId, Language, LiveEdgeDeviceRecord, LiveEdgeIngestPayload } from '../types/ids';
import { safeGetStorage, safeSetStorage } from '../utils/storage';

const CHANNEL_NAME = 'morqab_edge_telemetry';

const ZONE_OPTIONS: Array<{ id: EnterpriseId; ar: string; en: string }> = [
  { id: 'kafd', ar: 'المالية / كافد (KAFD)', en: 'KAFD Financial District' },
  { id: 'abu-bakr', ar: 'طريق أبو بكر الصديق', en: 'Abu Bakr Al Siddiq Rd' },
  { id: 'metro', ar: 'قطار الرياض', en: 'Riyadh Metro' },
  { id: 'sabic', ar: 'سابك · قرطبة', en: 'SABIC · Qurtubah' },
  { id: 'aramco-energy', ar: 'أرامكو السعودية · التخصصي', en: 'Saudi Aramco · Riyadh' },
  { id: 'healthcare', ar: 'مستشفى د. سليمان الحبيب', en: 'Dr. Sulaiman Al Habib' },
  { id: 'riyadh-gates', ar: 'المعالم والبوابات والقطاعات', en: 'Riyadh Landmarks & Gates' },
];

export const EdgeClientView: React.FC = () => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = safeGetStorage('edgeshield_lang');
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  });

  const [deviceId, setDeviceId] = useState<string>(() => {
    const saved = safeGetStorage('morqab_edge_client_id');
    if (saved) return saved;
    const generated = `edge-node-${Math.random().toString(36).slice(2, 6)}`;
    safeSetStorage('morqab_edge_client_id', generated);
    return generated;
  });

  const [deviceName, setDeviceName] = useState<string>(() => {
    return safeGetStorage('morqab_edge_client_name') || 'طرفية جوال ميدانية — الرياض';
  });

  const [sourceKind, setSourceKind] = useState<'mobile' | 'esp32' | 'raspberry-pi' | 'sensor'>('mobile');
  const [zone, setZone] = useState<EnterpriseId>('kafd');
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [status, setStatus] = useState<DeviceStatus>('normal');
  const [mitigationMs, setMitigationMs] = useState<number | null>(null);
  const [packetsSent, setPacketsSent] = useState<number>(0);
  const [packetRatePps, setPacketRatePps] = useState<number>(46);
  const [accelMag, setAccelMag] = useState<number>(9.81);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsEnabled, setGpsEnabled] = useState<boolean>(false);
  const [motionEnabled, setMotionEnabled] = useState<boolean>(false);
  const [serverReachable, setServerReachable] = useState<boolean>(true);
  const [lastAckTime, setLastAckTime] = useState<string>('—');
  const [showCliSnippet, setShowCliSnippet] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const accelRef = useRef<number>(9.81);
  const statusRef = useRef<DeviceStatus>('normal');
  statusRef.current = status;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    safeSetStorage('edgeshield_lang', lang);
  }, [lang]);

  useEffect(() => {
    safeSetStorage('morqab_edge_client_id', deviceId);
  }, [deviceId]);

  useEffect(() => {
    safeSetStorage('morqab_edge_client_name', deviceName);
  }, [deviceName]);

  // Listen to BroadcastChannel + SSE for isolation / restore commands from Morqab dashboard
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (ev) => {
        const msg = ev.data as { type?: string; deviceId?: string; mitigationMs?: number } | undefined;
        if (!msg || msg.deviceId !== deviceId) return;
        if (msg.type === 'isolated') {
          setStatus('isolated');
          setMitigationMs(msg.mitigationMs ?? 38);
        } else if (msg.type === 'restored') {
          setStatus('normal');
          setMitigationMs(null);
          setPacketRatePps(46);
        }
      };
    }

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/edge/stream');
      es.onerror = () => {};
      es.addEventListener('isolated', (ev) => {
        const rec = JSON.parse((ev as MessageEvent).data) as LiveEdgeDeviceRecord;
        if (rec.deviceId === deviceId) {
          setStatus('isolated');
          setMitigationMs(rec.mitigationMs ?? 38);
        }
      });
      es.addEventListener('restored', (ev) => {
        const rec = JSON.parse((ev as MessageEvent).data) as LiveEdgeDeviceRecord;
        if (rec.deviceId === deviceId) {
          setStatus('normal');
          setMitigationMs(null);
          setPacketRatePps(46);
        }
      });
      es.addEventListener('snapshot', (ev) => {
        const data = JSON.parse((ev as MessageEvent).data) as { devices: LiveEdgeDeviceRecord[] };
        const match = data.devices?.find((d) => d.deviceId === deviceId);
        if (match) {
          setStatus(match.status);
          if (match.status === 'isolated') {
            setMitigationMs(match.mitigationMs ?? 38);
          }
        }
      });
    } catch {
      // SSE optional in static dev mode
    }

    return () => {
      bc?.close();
      channelRef.current = null;
      es?.close();
    };
  }, [deviceId]);

  // Real browser accelerometer listener
  useEffect(() => {
    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const mag = Number(Math.sqrt(x * x + y * y + z * z).toFixed(2));
      if (Number.isFinite(mag) && mag > 0) {
        accelRef.current = mag;
        setAccelMag(mag);
        setMotionEnabled(true);
      }
    };

    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, []);

  const requestDeviceSensors = async () => {
    // Request iOS Motion permission if needed
    const dm = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof dm?.requestPermission === 'function') {
      try {
        const perm = await dm.requestPermission();
        if (perm === 'granted') setMotionEnabled(true);
      } catch {
        // ignore
      }
    }
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextCoords = {
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
          };
          setCoords(nextCoords);
          setGpsEnabled(true);
          void sendTelemetryPacket(false, nextCoords);
        },
        () => {
          setGpsEnabled(false);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  };


  const applyCoordsAndSend = async (latVal: number, lngVal: number, anomaly = false, labelAr = 'تم تحديد الموقع', labelEn = 'Location set') => {
    const clean = {
      lat: Number(latVal.toFixed(5)),
      lng: Number(lngVal.toFixed(5)),
    };
    setCoords(clean);
    setGpsEnabled(true);
    setStatusNote(lang === 'ar' ? `${labelAr}: ${clean.lat}, ${clean.lng}` : `${labelEn}: ${clean.lat}, ${clean.lng}`);
    await sendTelemetryPacket(anomaly, clean);
  };

  const sendTelemetryPacket = useCallback(
    async (isAnomalyBurst = false, overrideCoords?: { lat: number; lng: number }) => {
      if (statusRef.current === 'isolated' && !isAnomalyBurst) {
        return;
      }

      const nextRate = isAnomalyBurst
        ? Math.round(780 + Math.random() * 180)
        : Math.round(38 + Math.random() * 20);
      const nextAccel = isAnomalyBurst
        ? Number((22.4 + Math.random() * 6.5).toFixed(2))
        : motionEnabled
        ? accelRef.current
        : Number((9.78 + (Math.random() - 0.5) * 0.14).toFixed(2));

      setPacketRatePps(nextRate);
      if (!motionEnabled) setAccelMag(nextAccel);

      const effectiveLat = overrideCoords?.lat ?? coords?.lat;
      const effectiveLng = overrideCoords?.lng ?? coords?.lng;

      const payload: LiveEdgeIngestPayload = {
        deviceId: deviceId.trim() || 'edge-node-live',
        deviceName: deviceName.trim() || 'Live Edge Node',
        zone,
        lat: effectiveLat,
        lng: effectiveLng,
        packetRatePps: nextRate,
        bandwidthKbps: Math.round(nextRate * 4.2),
        accelMagnitude: nextAccel,
        speedKmh: 0,
        isAnomaly: isAnomalyBurst,
        attackType: isAnomalyBurst ? 'zero-day-c2' : undefined,
        sourceKind,
      };

      if (isAnomalyBurst) {
        setStatus('alert');
      }

      // Broadcast locally across tabs immediately
      channelRef.current?.postMessage({ type: 'telemetry', payload });

      // Send to Morqab Edge Receiver backend over Wi-Fi / HTTP
      try {
        const res = await fetch('/api/edge/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            accepted?: boolean;
            status?: DeviceStatus;
            mitigationMs?: number;
          };
          setServerReachable(true);
          setPacketsSent((c) => c + 1);
          setLastAckTime(new Date().toTimeString().slice(0, 8));
          if (json.status === 'isolated') {
            setStatus('isolated');
            setMitigationMs(json.mitigationMs ?? 38);
          }
        } else {
          setServerReachable(false);
        }
      } catch {
        setServerReachable(false);
        setPacketsSent((c) => c + 1);
        setLastAckTime(new Date().toTimeString().slice(0, 8));
      }
    },
    [coords?.lat, coords?.lng, deviceId, deviceName, motionEnabled, sourceKind, zone]
  );

  // Continuous 1-second heartbeat / sensor stream
  useEffect(() => {
    if (!isStreaming) return;
    void sendTelemetryPacket(false);
    const id = window.setInterval(() => {
      if (statusRef.current !== 'isolated') {
        void sendTelemetryPacket(false);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isStreaming, sendTelemetryPacket]);

  const handleTriggerAnomaly = async () => {
    if (status === 'isolated') return;
    await sendTelemetryPacket(true);
  };

  const handleLocalReset = async () => {
    try {
      await fetch(`/api/edge/devices/${encodeURIComponent(deviceId)}/restore`, {
        method: 'POST',
      });
    } catch {
      // ignore if offline
    }
    channelRef.current?.postMessage({ type: 'restored', deviceId });
    setStatus('normal');
    setMitigationMs(null);
    setPacketRatePps(46);
  };

  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#080B10] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-white/80 dark:bg-[#080B10]/80 border-b border-slate-200/80 dark:border-[#1A212D] px-4 py-3 flex items-center justify-between gap-3">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100/90 dark:bg-[#0D121A] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1A212D] hover:bg-slate-200/70 dark:hover:bg-[#111A2B] transition-colors"
        >
          <BackArrow className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isAr ? 'العودة للوحة مُرقاب' : 'Back to Morqab'}</span>
        </a>

        <div className="text-sm font-bold tracking-tight">
          {isAr ? 'مُرقاب | طرفية الحافة الحية' : 'Morqab | Live Edge Client'}
        </div>

        <button
          type="button"
          onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-100/90 dark:bg-[#0B111C]/90 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-sky-400/20 hover:bg-slate-200/70 dark:hover:bg-[#111A2B] transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isAr ? 'English' : 'العربية'}</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto p-4 sm:p-6 space-y-4">
        {/* Live Status Banner */}
        <section
          className={`rounded-xl border-2 p-4 space-y-2 transition-colors ${
            status === 'isolated'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 dark:border-rose-700'
              : status === 'alert'
              ? 'bg-red-600 text-white border-red-800'
              : 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {status === 'isolated' ? (
                <>
                  <Lock className="w-5 h-5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
                  <span className="text-rose-900 dark:text-rose-100">
                    {isAr
                      ? 'تم عزل هذه الطرفية استباقياً من مُرقاب (< 100 ms)'
                      : 'Proactively Isolated by Morqab (< 100 ms)'}
                  </span>
                </>
              ) : status === 'alert' ? (
                <>
                  <AlertOctagon className="w-5 h-5 animate-pulse" aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'حزمة شاذة مُرسلة — جاري الرصد والاحتواء في مُرقاب!'
                      : 'Anomalous Burst Sent — Triggering Morqab Alert!'}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="text-emerald-900 dark:text-emerald-100">
                    {isAr ? 'متصل ويبث قراءات الحافة بأمان' : 'Streaming Live Telemetry Safely'}
                  </span>
                </>
              )}
            </div>
            <span
              dir="ltr"
              className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/10 dark:bg-white/10"
            >
              {serverReachable ? 'Wi-Fi / HTTP' : 'Local Bridge'}
            </span>
          </div>

          <p
            className={`text-xs leading-relaxed ${
              status === 'alert'
                ? 'text-red-50'
                : status === 'isolated'
                ? 'text-rose-800 dark:text-rose-200'
                : 'text-emerald-800 dark:text-emerald-200'
            }`}
          >
            {status === 'isolated'
              ? isAr
                ? `رصد مُرقاب شذوذاً سلوكياً حرجاً وأغلق قناة الاتصال لهذه الطرفية خلال ${mitigationMs ?? 38} مللي ثانية لمنع الامتداد الجانبي.`
                : `Morqab detected a critical anomaly and locked telemetry ingestion for this edge node in ${mitigationMs ?? 38} ms.`
              : status === 'alert'
              ? isAr
                ? 'تم إرسال حزم شذوذ عالية التردد إلى لوحة مُرقاب لتشغيل الإنذار الأحمر والعزل الاستباقي.'
                : 'High-rate anomaly burst transmitted to Morqab dashboard for sub-100ms containment.'
              : isAr
              ? 'يتم إرسال نبضات القياس ومعدل الحزم مباشرة إلى لوحة مُرقاب الرئيسية.'
              : 'Sending live edge heartbeat and sensor packets to the Morqab command dashboard.'}
          </p>

          {status === 'isolated' && (
            <button
              type="button"
              onClick={handleLocalReset}
              className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 cursor-pointer"
            >
              {isAr ? 'إعادة ضبط واستعادة الاتصال' : 'Request Restoration'}
            </button>
          )}
        </section>

        {/* Primary Anomaly Trigger Button */}
        <section className="bg-white/95 dark:bg-[#0B111C]/90 backdrop-blur-md border border-slate-200 dark:border-sky-400/20 rounded-xl p-4 space-y-3">
          <button
            type="button"
            disabled={status === 'isolated'}
            onClick={handleTriggerAnomaly}
            className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <span>
              {isAr
                ? 'محاكاة اختراق من هذا الجهاز (Trigger Anomaly)'
                : 'Trigger Anomaly Burst from This Device'}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#080B10] border border-slate-200 dark:border-sky-400/15">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'معدل الحزم' : 'Packet Rate'}
              </div>
              <div dir="ltr" className="text-sm font-bold font-mono tabular-nums mt-0.5">
                {status === 'isolated' ? 0 : packetRatePps} pps
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/15">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'مستشعر التسارع' : 'Accelerometer'}
              </div>
              <div dir="ltr" className="text-sm font-bold font-mono tabular-nums mt-0.5">
                {accelMag} m/s²
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/15">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'الحزم المرسلة' : 'Packets Sent'}
              </div>
              <div dir="ltr" className="text-sm font-bold font-mono tabular-nums mt-0.5">
                {packetsSent}
              </div>
            </div>
          </div>
        </section>

        {/* Device Configuration */}
        <section className="bg-white/95 dark:bg-[#0B111C]/90 backdrop-blur-md border border-slate-200 dark:border-sky-400/20 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>{isAr ? 'إعدادات الطرفية الميدانية' : 'Edge Node Configuration'}</span>
            </h2>
            <span dir="ltr" className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {lastAckTime}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="block text-slate-500 dark:text-slate-400">
                {isAr ? 'معرّف الطرفية (Device ID)' : 'Device ID'}
              </span>
              <input
                type="text"
                dir="ltr"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-slate-500 dark:text-slate-400">
                {isAr ? 'اسم الجهاز' : 'Device Name'}
              </span>
              <input
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 text-xs text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-slate-500 dark:text-slate-400">
                {isAr ? 'المنطقة المستهدفة بالرياض' : 'Riyadh Zone'}
              </span>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as EnterpriseId)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 text-xs text-slate-900 dark:text-slate-100"
              >
                {ZONE_OPTIONS.map((z) => (
                  <option key={z.id} value={z.id}>
                    {isAr ? z.ar : z.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-slate-500 dark:text-slate-400">
                {isAr ? 'نوع الطرفية' : 'Hardware Type'}
              </span>
              <select
                value={sourceKind}
                onChange={(e) =>
                  setSourceKind(e.target.value as 'mobile' | 'esp32' | 'raspberry-pi' | 'sensor')
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="mobile">{isAr ? 'متصفح الجوال (Smartphone)' : 'Smartphone Browser'}</option>
                <option value="raspberry-pi">Raspberry Pi 4B</option>
                <option value="esp32">ESP32 Wi-Fi Sensor</option>
                <option value="sensor">{isAr ? 'وحدة قياس ميدانية' : 'Field Sensor'}</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsStreaming((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#0F4C5C] text-white dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border dark:border-[#2DD4BF]/40 cursor-pointer"
            >
              {isStreaming ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAr ? 'إيقاف البث مؤقتاً' : 'Pause Stream'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAr ? 'استئناف البث الحي' : 'Resume Stream'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={requestDeviceSensors}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {gpsEnabled
                  ? isAr
                    ? `GPS مفعّل (${coords?.lat}, ${coords?.lng})`
                    : `GPS Active (${coords?.lat}, ${coords?.lng})`
                  : isAr
                  ? 'تفعيل حساسات الجوال و GPS'
                  : 'Enable Motion & GPS Sensors'}
              </span>
            </button>
              <button
                type="button"
                onClick={() =>
                  void applyCoordsAndSend(
                    coords?.lat ?? 24.7652,
                    coords?.lng ?? 46.6415,
                    false,
                    'تم تثبيت وإرسال الموقع',
                    'Pinned & sent location'
                  )
                }
                className="px-3 py-2 rounded-lg text-xs font-medium bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/25 transition cursor-pointer"
              >
                {lang === 'ar' ? 'إرسال الإحداثيات الحالية للخريطة' : 'Send Current Coords to Map'}
              </button>
              {statusNote && (
                <div className="w-full text-xs text-center font-medium text-[#0F4C5C] dark:text-[#2DD4BF] mt-1">
                  {statusNote}
                </div>
              )}

            <button
              type="button"
              onClick={() => setShowCliSnippet((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#080D16] border border-slate-200 dark:border-sky-400/20 text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'ربط ESP32 / Raspberry Pi' : 'ESP32 / Pi API'}</span>
            </button>
          </div>

          {showCliSnippet && (
            <div className="p-3 rounded-lg bg-[#06090F] border border-slate-800 dark:border-sky-400/20 text-slate-100 text-[11px] font-mono overflow-x-auto space-y-1.5" dir="ltr">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>POST {originUrl}/api/edge/ingest</span>
              </div>
              <pre className="whitespace-pre-wrap break-all opacity-90">{`curl -X POST ${originUrl}/api/edge/ingest \\
  -H "Content-Type: application/json" \\
  -d '{"deviceId":"pi-kafd-01","deviceName":"Raspberry Pi Edge","zone":"kafd","packetRatePps":860,"isAnomaly":true}'`}</pre>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
