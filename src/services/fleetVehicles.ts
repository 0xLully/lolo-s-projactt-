import { ConnectedVehicle, FleetCompanyId, IoTDevice, VehicleCheckpoint } from '../types/ids';

export interface FleetCompanyMeta {
  id: FleetCompanyId;
  nameEn: string;
  nameAr: string;
  color: string;
  darkColor: string;
}

export const FLEET_COMPANIES: FleetCompanyMeta[] = [
  {
    id: 'kafd-smart',
    nameEn: 'KAFD Smart Fleet',
    nameAr: 'أسطول كافد الذكي',
    color: '#0284C7',
    darkColor: '#38BDF8',
  },
  {
    id: 'logistics-supply',
    nameEn: 'Logistics Supply Co.',
    nameAr: 'شركة الإمداد اللوجستي',
    color: '#D97706',
    darkColor: '#FBBF24',
  },
  {
    id: 'urban-maintenance',
    nameEn: 'Urban Maintenance Fleet',
    nameAr: 'أسطول الصيانة الحضرية',
    color: '#059669',
    darkColor: '#34D399',
  },
];

export function interpolateVehiclePosition(
  checkpoints: VehicleCheckpoint[],
  progress: number
): { lat: number; lng: number; currentStep: 1 | 2 | 3 | 4 } {
  const count = checkpoints.length;
  if (count === 0) {
    return { lat: 24.7136, lng: 46.6753, currentStep: 1 };
  }
  const wrapped = ((progress % 1) + 1) % 1;
  const scaled = wrapped * count;
  const idx = Math.floor(scaled) % count;
  const nextIdx = (idx + 1) % count;
  const localT = scaled - Math.floor(scaled);

  const a = checkpoints[idx];
  const b = checkpoints[nextIdx];
  const lat = Number((a.lat + (b.lat - a.lat) * localT).toFixed(5));
  const lng = Number((a.lng + (b.lng - a.lng) * localT).toFixed(5));
  return { lat, lng, currentStep: a.step };
}

export function createInitialVehicles(): ConnectedVehicle[] {
  const nowStr = new Date().toTimeString().slice(0, 8);
  const rawSpecs: Array<Omit<ConnectedVehicle, 'currentStep' | 'geoCoords' | 'lastSeen'>> = [
    {
      id: 'veh-kafd-01',
      unitCode: 'KAFD-AV-01',
      nameEn: 'KAFD Autonomous Shuttle K-01',
      nameAr: 'مركبة كافد الذاتية K-01',
      companyId: 'kafd-smart',
      companyNameEn: 'KAFD Smart Fleet',
      companyNameAr: 'أسطول كافد الذكي',
      roadNameEn: 'KAFD Spine & King Fahd Rd',
      roadNameAr: 'محيط المالية (كافد) وطريق الملك فهد',
      ipAddress: '10.88.10.11',
      protocol: 'V2X-MQTT / mTLS',
      status: 'normal',
      speedKmh: 44,
      baseSpeedKmh: 44,
      routeProgress: 0.12,
      checkpoints: [
        { step: 1, labelEn: 'CODE · KAFD Station', labelAr: 'محطة المركز المالي كود', lat: 24.768, lng: 46.6436 },
        { step: 2, labelEn: 'KAFD North Tower Gate', labelAr: 'بوابة أبراج كافد الشمالية', lat: 24.7745, lng: 46.634 },
        { step: 3, labelEn: 'King Fahd · KAFD Wing', labelAr: 'محور الملك فهد · كافد', lat: 24.756, lng: 46.635 },
        { step: 4, labelEn: 'KAFD District Cooling', labelAr: 'منطقة التبريد المركزية', lat: 24.7645, lng: 46.6505 },
      ],
    },
    {
      id: 'veh-kafd-02',
      unitCode: 'KAFD-SEC-02',
      nameEn: 'KAFD Smart Patrol Unit K-02',
      nameAr: 'دورية أمان كافد الذكية K-02',
      companyId: 'kafd-smart',
      companyNameEn: 'KAFD Smart Fleet',
      companyNameAr: 'أسطول كافد الذكي',
      roadNameEn: 'Northern Ring & KAFD Perimeter',
      roadNameAr: 'الدائري الشمالي ومحيط كافد',
      ipAddress: '10.88.10.24',
      protocol: '5G-V2X / TLS',
      status: 'normal',
      speedKmh: 56,
      baseSpeedKmh: 56,
      routeProgress: 0.48,
      checkpoints: [
        { step: 1, labelEn: 'KAFD West Interchange', labelAr: 'تقاطع كافد الغربي', lat: 24.772, lng: 46.625 },
        { step: 2, labelEn: 'Northern Ring Exit 4', labelAr: 'مخرج ٤ الدائري الشمالي', lat: 24.782, lng: 46.648 },
        { step: 3, labelEn: 'Al Mursalat Junction', labelAr: 'تقاطع المرسلات', lat: 24.758, lng: 46.662 },
        { step: 4, labelEn: 'KAFD South Gate', labelAr: 'بوابة كافد الجنوبية', lat: 24.754, lng: 46.638 },
      ],
    },
    {
      id: 'veh-log-01',
      unitCode: 'LOG-CC-14',
      nameEn: 'Cold-Chain Logistics Unit L-14',
      nameAr: 'شاحنة الإمداد المبردة L-14',
      companyId: 'logistics-supply',
      companyNameEn: 'Logistics Supply Co.',
      companyNameAr: 'شركة الإمداد اللوجستي',
      roadNameEn: 'Abu Bakr Al Siddiq Rd',
      roadNameAr: 'طريق أبو بكر الصديق',
      ipAddress: '10.88.20.14',
      protocol: 'OBD-TLS / MQTT',
      status: 'normal',
      speedKmh: 68,
      baseSpeedKmh: 68,
      routeProgress: 0.28,
      checkpoints: [
        { step: 1, labelEn: 'An Narjis Hub', labelAr: 'نقطة انطلاق النرجس', lat: 24.801, lng: 46.676 },
        { step: 2, labelEn: 'Al Rabi · Northern Ring', labelAr: 'الربيع · الدائري الشمالي', lat: 24.775, lng: 46.687 },
        { step: 3, labelEn: 'King Abdullah Crossing', labelAr: 'تقاطع طريق الملك عبدالله', lat: 24.742, lng: 46.7 },
        { step: 4, labelEn: 'Salah Al Din Depot', labelAr: 'مستودع صلاح الدين', lat: 24.716, lng: 46.711 },
      ],
    },
    {
      id: 'veh-log-02',
      unitCode: 'LOG-EX-22',
      nameEn: 'Express Logistics Carrier L-22',
      nameAr: 'ناقل الإمداد السريع L-22',
      companyId: 'logistics-supply',
      companyNameEn: 'Logistics Supply Co.',
      companyNameAr: 'شركة الإمداد اللوجستي',
      roadNameEn: 'King Fahd Rd Corridor',
      roadNameAr: 'محور طريق الملك فهد',
      ipAddress: '10.88.20.22',
      protocol: 'OBD-TLS / CoAP',
      status: 'normal',
      speedKmh: 62,
      baseSpeedKmh: 62,
      routeProgress: 0.65,
      checkpoints: [
        { step: 1, labelEn: 'As Sahafah Gate', labelAr: 'بوابة حي الصحافة', lat: 24.788, lng: 46.634 },
        { step: 2, labelEn: 'Kingdom Centre Spine', labelAr: 'محور برج المملكة · العليا', lat: 24.714, lng: 46.671 },
        { step: 3, labelEn: 'Al Faisaliah Spine', labelAr: 'محور برج الفيصلية', lat: 24.691, lng: 46.683 },
        { step: 4, labelEn: 'Qasr Al Hokm Logistics', labelAr: 'نقطة تسليم قصر الحكم', lat: 24.642, lng: 46.709 },
      ],
    },
    {
      id: 'veh-mnt-01',
      unitCode: 'MNT-URB-07',
      nameEn: 'Urban Maintenance Unit M-07',
      nameAr: 'وحدة الصيانة الحضرية M-07',
      companyId: 'urban-maintenance',
      companyNameEn: 'Urban Maintenance Fleet',
      companyNameAr: 'أسطول الصيانة الحضرية',
      roadNameEn: 'Northern Ring Rd',
      roadNameAr: 'الطريق الدائري الشمالي',
      ipAddress: '10.88.30.07',
      protocol: 'CAN-V2X / TLS',
      status: 'normal',
      speedKmh: 72,
      baseSpeedKmh: 72,
      routeProgress: 0.35,
      checkpoints: [
        { step: 1, labelEn: 'Al Takhassousi Exit', labelAr: 'مخرج التخصصي الشمالي', lat: 24.756, lng: 46.615 },
        { step: 2, labelEn: 'KAFD Ring Crossing', labelAr: 'تقاطع الدائري · كافد', lat: 24.776, lng: 46.652 },
        { step: 3, labelEn: 'Abu Bakr Ring Exit', labelAr: 'مخرج طريق أبو بكر', lat: 24.788, lng: 46.688 },
        { step: 4, labelEn: 'Qurtubah · SABIC Gate', labelAr: 'مخرج قرطبة · سابك', lat: 24.798, lng: 46.726 },
      ],
    },
    {
      id: 'veh-mnt-02',
      unitCode: 'MNT-GRD-11',
      nameEn: 'Smart Grid Inspection Van M-11',
      nameAr: 'مركبة فحص الأصول الذكية M-11',
      companyId: 'urban-maintenance',
      companyNameEn: 'Urban Maintenance Fleet',
      companyNameAr: 'أسطول الصيانة الحضرية',
      roadNameEn: 'Al Takhassousi & Al Olaya',
      roadNameAr: 'محور التخصصي والعليا',
      ipAddress: '10.88.30.11',
      protocol: 'CAN-V2X / mTLS',
      status: 'normal',
      speedKmh: 51,
      baseSpeedKmh: 51,
      routeProgress: 0.82,
      checkpoints: [
        { step: 1, labelEn: 'Aramco Takhassousi', labelAr: 'محور أرامكو · التخصصي', lat: 24.696, lng: 46.658 },
        { step: 2, labelEn: 'Al Habib Medical Wing', labelAr: 'محيط مستشفى الحبيب', lat: 24.691, lng: 46.678 },
        { step: 3, labelEn: 'STC Olaya Station', labelAr: 'محطة العليا STC', lat: 24.731, lng: 46.663 },
        { step: 4, labelEn: 'Al Mutamarat Loop', labelAr: 'حلقة حي المؤتمرات', lat: 24.678, lng: 46.645 },
      ],
    },
  ];

  return rawSpecs.map((spec) => {
    const pos = interpolateVehiclePosition(spec.checkpoints, spec.routeProgress);
    return {
      ...spec,
      currentStep: pos.currentStep,
      geoCoords: { lat: pos.lat, lng: pos.lng },
      lastSeen: nowStr,
    };
  });
}

export function advanceVehiclesTick(vehicles: ConnectedVehicle[]): ConnectedVehicle[] {
  const nowStr = new Date().toTimeString().slice(0, 8);
  return vehicles.map((v, idx) => {
    if (v.status === 'isolated') {
      return {
        ...v,
        speedKmh: 0,
        lastSeen: nowStr,
      };
    }
    const stepIncrement = v.status === 'alert' ? 0.008 : 0.014 + (idx % 3) * 0.002;
    const nextProgress = (v.routeProgress + stepIncrement) % 1;
    const pos = interpolateVehiclePosition(v.checkpoints, nextProgress);
    const jitterSpeed =
      v.status === 'alert'
        ? Math.round(v.baseSpeedKmh * 1.35)
        : Math.max(22, Math.round(v.baseSpeedKmh + (Math.random() - 0.5) * 6));

    return {
      ...v,
      routeProgress: nextProgress,
      currentStep: pos.currentStep,
      geoCoords: { lat: pos.lat, lng: pos.lng },
      speedKmh: jitterSpeed,
      lastSeen: nowStr,
    };
  });
}

export function vehicleToIoTDevice(v: ConnectedVehicle): IoTDevice {
  return {
    id: v.id,
    enterprise: v.companyId === 'kafd-smart' ? 'kafd' : v.companyId === 'logistics-supply' ? 'abu-bakr' : 'riyadh-gates',
    enterpriseName: v.companyNameEn,
    enterpriseNameAr: v.companyNameAr,
    name: `${v.nameEn} (${v.unitCode})`,
    nameAr: `${v.nameAr} (${v.unitCode})`,
    category: 'Connected Vehicle',
    facilityZone: `${v.roadNameEn} · Checkpoint ${v.currentStep}/4`,
    facilityZoneAr: `${v.roadNameAr} · محطة المسار ${v.currentStep}/4`,
    ipAddress: v.ipAddress,
    macAddress: `V2X:${v.unitCode}`,
    edgeNode: 'V2X Edge TCU',
    protocol: v.protocol,
    status: v.status,
    anomalyScore: v.status === 'alert' ? 0.94 : v.status === 'isolated' ? 0 : 0.11,
    reconstructionError: v.status === 'alert' ? 0.79 : v.status === 'isolated' ? 0 : 0.062,
    packetRatePps: v.status === 'alert' ? 760 : v.status === 'isolated' ? 0 : 64,
    bandwidthKbps: v.status === 'alert' ? 3640 : v.status === 'isolated' ? 0 : 280,
    baselinePacketRatePps: 64,
    baselineBandwidthKbps: 280,
    cpuPercent: v.status === 'alert' ? 79 : v.status === 'isolated' ? 4 : 21,
    memoryMb: 88,
    lastSeen: v.lastSeen,
    activeEventId: null,
    attackPattern: v.attackPattern,
    attackPatternAr: v.attackPatternAr,
    defaultAttackTitle: 'Vehicle V2X Behavioral Anomaly',
    defaultAttackTitleAr: 'شذوذ سلوكي بوحدة اتصال المركبة',
    topologyPos: { x: 400, y: 260 },
    geoCoords: v.geoCoords,
    isVehicleUnit: true,
    vehicleId: v.id,
  };
}
