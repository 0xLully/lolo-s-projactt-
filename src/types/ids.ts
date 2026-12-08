export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';

export type DeviceStatus = 'normal' | 'alert' | 'isolated';

export type EnterpriseId =
  | 'abu-bakr'
  | 'metro'
  | 'kafd'
  | 'sabic'
  | 'aramco-energy'
  | 'healthcare'
  | 'riyadh-gates';

export type DeviceCategory =
  | 'IP Camera'
  | 'Road Sensor'
  | 'Metro Sensor'
  | 'Electronic Door'
  | 'Smart HVAC'
  | 'Energy Meter'
  | 'Storage Unit'
  | 'Edge Gateway'
  | 'Pipeline Pump'
  | 'Pressure Sensor'
  | 'Grid Transformer'
  | 'Connected Vehicle';

export type EdgeHardwareProfile =
  | 'raspberry-pi-4b'
  | 'jetson-nano'
  | 'siemens-iot2050'
  | 'cisco-ie3300'
  | 'esp32-s3';

export type ScenarioMode = 'normal' | 'zero-day-attack' | 'device-isolated';

export type AdapterMode = 'simulated' | 'fastapi-remote';

export interface SelectedFeatureSpec {
  id: string;
  code: string;
  label: string;
  labelAr: string;
  plainDescription: string;
  plainDescriptionAr: string;
  unit: string;
  l1RegularizationWeight: number;
  normalBaseline: number;
  category: 'Flow Timing' | 'Packet Dynamics' | 'Protocol Flags' | 'Payload Entropy';
}

export interface FeatureAttribution {
  featureId: string;
  code: string;
  label: string;
  labelAr: string;
  plainDescription: string;
  plainDescriptionAr: string;
  observedValue: number;
  baselineValue: number;
  unit: string;
  weight: number;
  perturbedWeight?: number;
}

export interface XaiExplanation {
  eventId: string;
  deviceId: string;
  deviceName: string;
  deviceNameAr: string;
  timestamp: string;
  decision: 'Normal Profile' | 'Zero-Day Intrusion';
  attackSignature: string;
  attackSignatureAr: string;
  plainSummary: string;
  plainSummaryAr: string;
  anomalyScore: number;
  reconstructionThreshold: number;
  modelRecallContext: number;
  latencyMs: number;
  baselineLatencyMs: number;
  faithfulnessAuc: number;
  robustnessRating: 'High' | 'Moderate';
  cosineStability: number;
  topKRetention: number;
  attributions: FeatureAttribution[];
}

export interface IoTDevice {
  id: string;
  enterprise: EnterpriseId;
  enterpriseName: string;
  enterpriseNameAr: string;
  name: string;
  nameAr: string;
  category: DeviceCategory;
  facilityZone: string;
  facilityZoneAr: string;
  ipAddress: string;
  macAddress: string;
  edgeNode: string;
  protocol: string;
  status: DeviceStatus;
  anomalyScore: number;
  reconstructionError: number;
  packetRatePps: number;
  bandwidthKbps: number;
  baselinePacketRatePps: number;
  baselineBandwidthKbps: number;
  cpuPercent: number;
  memoryMb: number;
  lastSeen: string;
  activeEventId: string | null;
  attackPattern?: string;
  attackPatternAr?: string;
  defaultAttackTitle: string;
  defaultAttackTitleAr: string;
  topologyPos: { x: number; y: number };
  geoCoords: { lat: number; lng: number };
  isLiveEdge?: boolean;
  isVehicleUnit?: boolean;
  vehicleId?: string;
}

export type FleetCompanyId = 'kafd-smart' | 'logistics-supply' | 'urban-maintenance';

export interface VehicleCheckpoint {
  step: 1 | 2 | 3 | 4;
  labelEn: string;
  labelAr: string;
  lat: number;
  lng: number;
}

export interface ConnectedVehicle {
  id: string;
  unitCode: string;
  nameEn: string;
  nameAr: string;
  companyId: FleetCompanyId;
  companyNameEn: string;
  companyNameAr: string;
  roadNameEn: string;
  roadNameAr: string;
  ipAddress: string;
  protocol: string;
  status: DeviceStatus;
  speedKmh: number;
  baseSpeedKmh: number;
  routeProgress: number; // 0..1 continuous along checkpoints
  currentStep: 1 | 2 | 3 | 4;
  geoCoords: { lat: number; lng: number };
  checkpoints: VehicleCheckpoint[];
  attackPattern?: string;
  attackPatternAr?: string;
  lastSeen: string;
}

export interface LiveEdgeIngestPayload {
  deviceId: string;
  deviceName?: string;
  zone?: EnterpriseId;
  lat?: number;
  lng?: number;
  packetRatePps?: number;
  bandwidthKbps?: number;
  accelMagnitude?: number;
  speedKmh?: number;
  isAnomaly?: boolean;
  attackType?: string;
  sourceKind?: 'mobile' | 'esp32' | 'raspberry-pi' | 'sensor';
}

export interface LiveEdgeDeviceRecord {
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

export interface TelemetryPoint {
  timestamp: string;
  tick: number;
  packetRatePps: number;
  reconstructionError: number;
  threshold: number;
  byteEntropy: number;
  anomalyScore: number;
  xaiLatencyMs: number;
  activeDeviceId: string;
  isAttackFrame: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  deviceNameAr: string;
  deviceIp: string;
  action:
    | 'Device Isolated'
    | 'Auto-Isolated'
    | 'Device Restored'
    | 'Zero-Day Detected'
    | 'Environment Reset';
  triggerSource: 'Manual Operator' | 'Proactive Auto-Response' | 'ASAE-DNN Detector';
  anomalyScore: number;
  xaiLatencyMs: number;
  topFeaturesSummary: string[];
  rationale: string;
  rationaleAr: string;
}

export interface QuantizationComparisonMetric {
  id: string;
  label: string;
  labelAr: string;
  baselineValue: string;
  baselineNumeric: number;
  quantizedValue: string;
  quantizedNumeric: number;
  unit: string;
  deltaSummary: string;
  deltaSummaryAr: string;
  targetNote: string;
  targetNoteAr: string;
  higherIsBetter: boolean;
}

export interface BenchmarkDataset {
  hardwareProfile: EdgeHardwareProfile;
  hardwareSpecs: string;
  hardwareSpecsAr: string;
  rawFeatureCount: number;
  selectedFeatureCount: number;
  metrics: QuantizationComparisonMetric[];
  perStageLatency: {
    stage: string;
    stageAr: string;
    baselineMs: number;
    quantizedMs: number;
  }[];
  featureReductionStages: {
    stage: string;
    stageAr: string;
    featureCount: number;
    memoryKb: number;
    description: string;
    descriptionAr: string;
  }[];
}

export interface EdgeAdapterConfig {
  mode: AdapterMode;
  endpointUrl: string;
  apiKeyHeader?: string;
  pollIntervalMs: number;
}

export interface EdgeIdsService {
  fetchTelemetry(deviceId?: string): Promise<{
    devices: IoTDevice[];
    stream: TelemetryPoint[];
  }>;
  triggerSimulation(
    targetDeviceId?: string,
    attackType?: string
  ): Promise<{
    eventId: string;
    affectedDevice: IoTDevice;
    explanation: XaiExplanation;
  }>;
  isolateDevice(
    deviceId: string,
    source?: 'Manual Operator' | 'Proactive Auto-Response'
  ): Promise<{
    device: IoTDevice;
    auditEntry: AuditLogEntry;
    elapsedMs?: number;
  }>;
  restoreDevice(deviceId: string): Promise<{
    device: IoTDevice;
    auditEntry: AuditLogEntry;
    elapsedMs?: number;
  }>;
  getXaiExplanation(eventId: string, noiseEpsilon?: number): Promise<XaiExplanation>;
  getAuditLogs(): Promise<AuditLogEntry[]>;
  getBenchmarks(hardware: EdgeHardwareProfile): Promise<BenchmarkDataset>;
}

export interface ResolutionFeedback {
  kind: 'isolated' | 'restored' | 'threat' | 'reset';
  deviceId: string;
  deviceName: string;
  deviceNameAr: string;
  elapsedMs: number;
  xaiLatencyMs: number;
  messageEn: string;
  messageAr: string;
}

export type IncidentLifecycleStage = 'detected' | 'isolating' | 'isolated' | 'restored';

export interface IncidentReport {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceNameAr: string;
  deviceIp: string;
  enterprise: EnterpriseId;
  locationEn: string;
  locationAr: string;
  attackTitleEn: string;
  attackTitleAr: string;
  howOccurredEn: string;
  howOccurredAr: string;
  anomalyScore: number;
  xaiLatencyMs: number;
  mitigationElapsedMs: number;
  stage: IncidentLifecycleStage;
  isAutoLifecycleActive: boolean;
  detectedAt: string;
  topIndicators: FeatureAttribution[];
}


