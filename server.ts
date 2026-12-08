import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

type DeviceStatus = 'normal' | 'alert' | 'isolated';

type EnterpriseId =
  | 'abu-bakr'
  | 'metro'
  | 'kafd'
  | 'sabic'
  | 'aramco-energy'
  | 'healthcare'
  | 'riyadh-gates';

interface LiveEdgeDeviceRecord {
  deviceId: string;
  deviceName: string;
  zone: EnterpriseId;
  lat: number;
  lng: number;
  packetRatePps: number;
  bandwidthKbps: number;
  accelMagnitude: number;
  speedKmh: number;
  status: DeviceStatus;
  sourceKind: 'mobile' | 'esp32' | 'raspberry-pi' | 'sensor';
  isAnomaly: boolean;
  attackType?: string;
  mitigationMs?: number;
  lastUpdated: number;
}

const ZONE_COORDS: Record<EnterpriseId, { lat: number; lng: number }> = {
  kafd: { lat: 24.7652, lng: 46.6415 },
  'abu-bakr': { lat: 24.7765, lng: 46.6865 },
  metro: { lat: 24.7312, lng: 46.6634 },
  sabic: { lat: 24.796, lng: 46.72 },
  'aramco-energy': { lat: 24.6965, lng: 46.6625 },
  healthcare: { lat: 24.6922, lng: 46.6785 },
  'riyadh-gates': { lat: 24.7113, lng: 46.6744 },
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '256kb' }));

// CORS headers so smartphone browsers, ESP32, or Raspberry Pi on the same Wi-Fi can ingest freely
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

const liveDevices = new Map<string, LiveEdgeDeviceRecord>();
const sseClients = new Set<Response>();

function sanitizeZone(zone?: string): EnterpriseId {
  if (
    zone === 'kafd' ||
    zone === 'abu-bakr' ||
    zone === 'metro' ||
    zone === 'sabic' ||
    zone === 'aramco-energy' ||
    zone === 'healthcare' ||
    zone === 'riyadh-gates'
  ) {
    return zone;
  }
  return 'kafd';
}

function isWithinRiyadhBounds(lat?: number, lng?: number): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

function broadcastEvent(event: string, payload: unknown): void {
  const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(frame);
    } catch {
      sseClients.delete(client);
    }
  }
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'morqab-edge-receiver',
    activeLiveDevices: liveDevices.size,
  });
});

app.get('/api/edge/devices', (_req: Request, res: Response) => {
  res.json({ devices: Array.from(liveDevices.values()) });
});

app.get('/api/edge/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);
  res.write(
    `event: snapshot\ndata: ${JSON.stringify({ devices: Array.from(liveDevices.values()) })}\n\n`
  );

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

app.post('/api/edge/ingest', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const rawId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';
  const deviceId = rawId || `edge-node-${Date.now().toString().slice(-4)}`;

  const existing = liveDevices.get(deviceId);
  if (existing && existing.status === 'isolated') {
    res.json({
      ok: true,
      accepted: false,
      status: 'isolated',
      mitigationMs: existing.mitigationMs ?? 42,
      device: existing,
    });
    return;
  }

  const zone = sanitizeZone(typeof body.zone === 'string' ? body.zone : existing?.zone);
  const zoneAnchor = ZONE_COORDS[zone];
  const rawLat = typeof body.lat === 'number' ? body.lat : Number(body.lat);
  const rawLng = typeof body.lng === 'number' ? body.lng : Number(body.lng);
  const lat = isWithinRiyadhBounds(rawLat, rawLng) ? rawLat : existing?.lat ?? zoneAnchor.lat;
  const lng = isWithinRiyadhBounds(rawLat, rawLng) ? rawLng : existing?.lng ?? zoneAnchor.lng;

  const packetRatePps = Math.max(
    1,
    Math.round(Number(body.packetRatePps ?? (body.isAnomaly ? 840 : 48)) || 48)
  );
  const bandwidthKbps = Math.max(
    8,
    Math.round(Number(body.bandwidthKbps ?? packetRatePps * 4.2) || 192)
  );
  const accelMagnitude = Number(
    (Number(body.accelMagnitude ?? (body.isAnomaly ? 24.5 : 9.81)) || 9.81).toFixed(2)
  );
  const speedKmh = Math.max(0, Math.round(Number(body.speedKmh ?? 0) || 0));
  const isAnomaly = Boolean(body.isAnomaly) || packetRatePps >= 350;

  const sourceKindRaw = typeof body.sourceKind === 'string' ? body.sourceKind : existing?.sourceKind;
  const sourceKind: LiveEdgeDeviceRecord['sourceKind'] =
    sourceKindRaw === 'esp32' ||
    sourceKindRaw === 'raspberry-pi' ||
    sourceKindRaw === 'sensor' ||
    sourceKindRaw === 'mobile'
      ? sourceKindRaw
      : 'mobile';

  const record: LiveEdgeDeviceRecord = {
    deviceId,
    deviceName:
      typeof body.deviceName === 'string' && body.deviceName.trim()
        ? body.deviceName.trim()
        : existing?.deviceName ?? `Live Edge (${deviceId})`,
    zone,
    lat,
    lng,
    packetRatePps,
    bandwidthKbps,
    accelMagnitude,
    speedKmh,
    status: isAnomaly ? 'alert' : 'normal',
    sourceKind,
    isAnomaly,
    attackType: typeof body.attackType === 'string' ? body.attackType : undefined,
    mitigationMs: existing?.mitigationMs,
    lastUpdated: Date.now(),
  };

  liveDevices.set(deviceId, record);
  broadcastEvent('telemetry', record);

  res.json({
    ok: true,
    accepted: true,
    status: record.status,
    device: record,
  });
});

app.post('/api/edge/devices/:id/isolate', (req: Request, res: Response) => {
  const deviceId = req.params.id;
  const existing = liveDevices.get(deviceId);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const mitigationMs = Math.max(
    18,
    Math.min(94, Math.round(Number(body.mitigationMs) || 38))
  );

  if (!existing) {
    res.status(404).json({ ok: false, error: 'Device not found' });
    return;
  }

  const updated: LiveEdgeDeviceRecord = {
    ...existing,
    status: 'isolated',
    packetRatePps: 0,
    bandwidthKbps: 0,
    isAnomaly: false,
    mitigationMs,
    lastUpdated: Date.now(),
  };
  liveDevices.set(deviceId, updated);
  broadcastEvent('isolated', updated);

  res.json({ ok: true, mitigationMs, device: updated });
});

app.post('/api/edge/devices/:id/restore', (req: Request, res: Response) => {
  const deviceId = req.params.id;
  const existing = liveDevices.get(deviceId);

  if (!existing) {
    res.status(404).json({ ok: false, error: 'Device not found' });
    return;
  }

  const updated: LiveEdgeDeviceRecord = {
    ...existing,
    status: 'normal',
    packetRatePps: 42,
    bandwidthKbps: 176,
    isAnomaly: false,
    attackType: undefined,
    lastUpdated: Date.now(),
  };
  liveDevices.set(deviceId, updated);
  broadcastEvent('restored', updated);

  res.json({ ok: true, device: updated });
});

function serveDist() {
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(express.static(DIST_DIR));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (err) {
      if (fs.existsSync(DIST_DIR)) {
        serveDist();
      } else {
        throw err;
      }
    }
  } else if (fs.existsSync(DIST_DIR)) {
    serveDist();
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Morqab Edge Receiver & UI listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
