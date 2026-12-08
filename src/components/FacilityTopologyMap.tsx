import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertOctagon,
  CheckCircle2,
  LocateFixed,
  Maximize2,
  Minimize2,
  Navigation,
  RotateCcw,
  ShieldOff,
  Timer,
  Truck,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { FLEET_COMPANIES } from '../services/fleetVehicles';
import {
  ConnectedVehicle,
  EnterpriseId,
  FleetCompanyId,
  IncidentReport,
  IoTDevice,
  Language,
  ResolutionFeedback,
} from '../types/ids';
import { DeviceIllustration } from './DeviceIllustration';
import { IncidentReportCard } from './IncidentReportCard';

interface FacilityTopologyMapProps {
  devices: IoTDevice[];
  vehicles?: ConnectedVehicle[];
  selectedDeviceId: string;
  selectedEnterprise?: EnterpriseId | 'all';
  selectedCompany?: FleetCompanyId | 'all';
  selectedVehicleId?: string | null;
  isStreaming: boolean;
  lang: Language;
  isDark: boolean;
  incidentReport?: IncidentReport | null;
  resolutionFeedback?: ResolutionFeedback | null;
  isSimulating?: boolean;
  onSelectDevice: (deviceId: string) => void;
  onSelectEnterprise?: (ent: EnterpriseId | 'all') => void;
  onSelectCompany?: (company: FleetCompanyId | 'all') => void;
  onSelectVehicle?: (vehicleId: string | null) => void;
  onSimulateDeviceAttack?: (deviceId?: string) => void;
  onIsolateDevice?: (deviceId: string) => void;
  onRestoreDevice?: (deviceId: string) => void;
  onDismissIncidentReport?: () => void;
  compactLayout?: boolean;
  prototypeMode?: boolean;
}

const RIYADH_CENTER: [number, number] = [24.7136, 46.6753];
const DEFAULT_ZOOM = 12;

const ZONE_BUTTONS: Array<EnterpriseId | 'all'> = [
  'all',
  'kafd',
  'sabic',
  'aramco-energy',
  'healthcare',
  'abu-bakr',
  'metro',
  'riyadh-gates',
];

const SHORT_DEVICE_NAMES: Record<string, { en: string; ar: string }> = {
  'dev-abubakr-cam': { en: 'Abu Bakr · Traffic Cam', ar: 'أبو بكر — كاميرا المرور' },
  'dev-abubakr-sensor': { en: 'Abu Bakr · Road Sensor', ar: 'أبو بكر — حساس الطريق' },
  'dev-abubakr-meter': { en: 'Abu Bakr · Signal Unit', ar: 'أبو بكر — وحدة الإشارات' },
  'dev-metro-gate': { en: 'Metro · STC Olaya', ar: 'المترو — محطة العليا STC' },
  'dev-metro-sensor': { en: 'Metro · Qasr Al Hokm', ar: 'المترو — محطة قصر الحكم' },
  'dev-metro-cam': { en: 'Metro · Al Hamra', ar: 'المترو — محطة الحمراء' },
  'dev-metro-kafd-code': {
    en: 'CODE · KAFD Financial Stn',
    ar: 'كود · أبراج المالية / المركز المالي',
  },
  'dev-metro-salman': { en: 'Metro · King Salman Oasis', ar: 'محطة واحة الملك سلمان' },
  'dev-kafd-gate': { en: 'KAFD · Tower Gate', ar: 'كافد — البوابة الذكية' },
  'dev-kafd-hvac': { en: 'KAFD · District HVAC', ar: 'كافد — التكييف المركزي' },
  'dev-kafd-meter': { en: 'KAFD · Power Meter', ar: 'كافد — عداد الطاقة' },
  'dev-gate-diplomatic': { en: 'Al Safarat · Gate', ar: 'السفارات — البوابة' },
  'dev-facility-storage': { en: 'Riyadh · Storage Vault', ar: 'الرياض — وحدة التخزين' },
  'dev-gw-riyadh': { en: 'Morqab · Central Hub', ar: 'مُرقاب — المركز الرئيسي' },
  'dev-sabic-gw': { en: 'SABIC · Telemetry GW', ar: 'سابك — بوابة التحكم' },
  'dev-sabic-sensor': { en: 'SABIC · Pressure Sensor', ar: 'سابك — مستشعر الضغط' },
  'dev-aramco-ops': { en: 'Aramco · Energy Node', ar: 'أرامكو — التشغيل والطاقة' },
  'dev-aramco-gate': { en: 'Aramco · Smart Gate', ar: 'أرامكو — البوابة الذكية' },
  'dev-habib-icu': { en: 'Al Habib · Olaya Ward', ar: 'سليمان الحبيب — العليا' },
  'dev-habib-power': { en: 'Al Habib · Power Unit', ar: 'سليمان الحبيب — الطاقة' },
  'dev-stc-core': { en: 'STC · Mursalat Core', ar: 'STC — خادم المرسلات' },
  'dev-rajhi-fintech': { en: 'Banking · King Fahd Hub', ar: 'المصرفي — الملك فهد' },
  'dev-kingdom-tower': { en: 'Kingdom Centre · Gate', ar: 'برج المملكة — البوابة' },
  'dev-faisaliah-tower': { en: 'Al Faisaliah · Systems', ar: 'برج الفيصلية — الأنظمة' },
};

type MetroLineId = 'blue' | 'red' | 'orange' | 'yellow' | 'green' | 'purple';

interface MetroLineSpec {
  id: MetroLineId;
  nameAr: string;
  nameEn: string;
  lightColor: string;
  darkColor: string;
  coords: [number, number][];
}

const RIYADH_METRO_LINES: MetroLineSpec[] = [
  {
    id: 'blue',
    nameAr: 'الأزرق',
    nameEn: 'Blue',
    lightColor: '#0284C7',
    darkColor: '#38BDF8',
    coords: [
      [24.828, 46.609],
      [24.819, 46.614],
      [24.812, 46.618],
      [24.801, 46.624],
      [24.789, 46.631],
      [24.777, 46.637],
      [24.768, 46.6436],
      [24.7649, 46.6406],
      [24.754, 46.649],
      [24.748, 46.653],
      [24.742, 46.657],
      [24.7312, 46.6634],
      [24.718, 46.671],
      [24.7114, 46.6738],
      [24.705, 46.677],
      [24.699, 46.68],
      [24.694, 46.6825],
      [24.6904, 46.6845],
      [24.669, 46.697],
      [24.6515, 46.7062],
      [24.6462, 46.7108],
      [24.639, 46.712],
      [24.6318, 46.7134],
      [24.626, 46.715],
      [24.621, 46.7165],
      [24.614, 46.719],
      [24.603, 46.721],
      [24.593, 46.724],
      [24.585, 46.726],
      [24.576, 46.728],
    ],
  },
  {
    id: 'red',
    nameAr: 'الأحمر',
    nameEn: 'Red',
    lightColor: '#DC2626',
    darkColor: '#F87171',
    coords: [
      [24.722, 46.618],
      [24.7166, 46.6388],
      [24.724, 46.652],
      [24.7275, 46.6575],
      [24.7312, 46.6634],
      [24.734, 46.67],
      [24.737, 46.679],
      [24.7405, 46.6885],
      [24.7445, 46.701],
      [24.7485, 46.7145],
      [24.7525, 46.727],
      [24.756, 46.739],
      [24.7642, 46.7645],
      [24.77, 46.783],
      [24.776, 46.801],
      [24.782, 46.818],
    ],
  },
  {
    id: 'orange',
    nameAr: 'البرتقالي',
    nameEn: 'Orange',
    lightColor: '#EA580C',
    darkColor: '#FB923C',
    coords: [
      [24.596, 46.565],
      [24.599, 46.575],
      [24.602, 46.584],
      [24.605, 46.594],
      [24.609, 46.609],
      [24.614, 46.625],
      [24.618, 46.646],
      [24.622, 46.668],
      [24.6318, 46.7134],
      [24.634, 46.72],
      [24.637, 46.728],
      [24.64, 46.735],
      [24.643, 46.742],
      [24.648, 46.754],
      [24.656, 46.774],
      [24.663, 46.788],
      [24.671, 46.802],
      [24.682, 46.818],
      [24.689, 46.836],
      [24.696, 46.855],
    ],
  },
  {
    id: 'yellow',
    nameAr: 'الأصفر',
    nameEn: 'Yellow',
    lightColor: '#CA8A04',
    darkColor: '#FACC15',
    coords: [
      [24.7649, 46.6406],
      [24.768, 46.6436],
      [24.7755, 46.672],
      [24.783, 46.687],
      [24.791, 46.702],
      [24.835, 46.726],
      [24.852, 46.722],
      [24.922, 46.706],
      [24.942, 46.702],
      [24.958, 46.699],
    ],
  },
  {
    id: 'green',
    nameAr: 'الأخضر',
    nameEn: 'Green',
    lightColor: '#16A34A',
    darkColor: '#4ADE80',
    coords: [
      [24.7405, 46.6885],
      [24.733, 46.69],
      [24.726, 46.692],
      [24.719, 46.694],
      [24.712, 46.696],
      [24.705, 46.698],
      [24.698, 46.7],
      [24.688, 46.703],
      [24.676, 46.705],
      [24.664, 46.708],
      [24.655, 46.709],
      [24.6462, 46.7108],
    ],
  },
  {
    id: 'purple',
    nameAr: 'البنفسجي',
    nameEn: 'Purple',
    lightColor: '#9333EA',
    darkColor: '#C084FC',
    coords: [
      [24.7655, 46.6406],
      [24.7762, 46.672],
      [24.7835, 46.6875],
      [24.7918, 46.703],
      [24.782, 46.742],
      [24.773, 46.753],
      [24.7642, 46.7645],
      [24.754, 46.773],
      [24.744, 46.781],
      [24.733, 46.789],
      [24.722, 46.798],
      [24.703, 46.808],
      [24.682, 46.818],
    ],
  },
];

interface MetroStationStop {
  id: string;
  lat: number;
  lng: number;
  labelAr: string;
  labelEn: string;
  lines: MetroLineId[];
  interchange?: boolean;
  linkedDeviceId?: string;
}

const METRO_STATION_STOPS: MetroStationStop[] = [
  // Blue Line (Line 1)
  { id: 'st-qirawan', lat: 24.828, lng: 46.609, labelAr: 'القيروان', labelEn: 'Al Qirawan', lines: ['blue'] },
  { id: 'st-yasmin', lat: 24.819, lng: 46.614, labelAr: 'الياسمين', labelEn: 'Al Yasmin', lines: ['blue'] },
  { id: 'st-sab', lat: 24.812, lng: 46.618, labelAr: 'ساب (SAB)', labelEn: 'SAB', lines: ['blue'] },
  { id: 'st-sahafah', lat: 24.801, lng: 46.624, labelAr: 'الصحافة', labelEn: 'As Sahafah', lines: ['blue'] },
  { id: 'st-habib', lat: 24.789, lng: 46.631, labelAr: 'د. سليمان الحبيب', labelEn: 'Dr. Sulaiman Al Habib', lines: ['blue'] },
  { id: 'st-aqiq', lat: 24.777, lng: 46.637, labelAr: 'العقيق', labelEn: 'Al Aqiq', lines: ['blue'] },
  {
    id: 'st-kafd-code',
    lat: 24.768,
    lng: 46.6436,
    labelAr: 'كود · أبراج المالية / محطة المركز المالي',
    labelEn: 'CODE · KAFD Financial Station',
    lines: ['blue', 'yellow', 'purple'],
    interchange: true,
    linkedDeviceId: 'dev-metro-kafd-code',
  },
  { id: 'st-murooj', lat: 24.754, lng: 46.649, labelAr: 'المروج', labelEn: 'Al Murooj', lines: ['blue'] },
  { id: 'st-mursalat', lat: 24.748, lng: 46.653, labelAr: 'المرسلات', labelEn: 'Al Mursalat', lines: ['blue'] },
  { id: 'st-kingfahd-dist', lat: 24.742, lng: 46.657, labelAr: 'حي الملك فهد', labelEn: 'King Fahd Dist', lines: ['blue'] },
  {
    id: 'st-stc',
    lat: 24.7312,
    lng: 46.6634,
    labelAr: 'محطة العليا (STC)',
    labelEn: 'STC Olaya',
    lines: ['blue', 'red'],
    interchange: true,
    linkedDeviceId: 'dev-metro-gate',
  },
  { id: 'st-oruba', lat: 24.718, lng: 46.671, labelAr: 'العروبة', labelEn: 'Al Urubah', lines: ['blue'] },
  { id: 'st-worood', lat: 24.7114, lng: 46.6738, labelAr: 'الورود', labelEn: 'Al Wurud', lines: ['blue'] },
  { id: 'st-inma', lat: 24.705, lng: 46.677, labelAr: 'مصرف الإنماء', labelEn: 'Alinma Bank', lines: ['blue'] },
  { id: 'st-bilad', lat: 24.699, lng: 46.68, labelAr: 'بنك البلاد', labelEn: 'Bank Albilad', lines: ['blue'] },
  { id: 'st-olaya-faisaliah', lat: 24.694, lng: 46.6825, labelAr: 'العليا / الفيصلية', labelEn: 'Olaya / Al Faisaliah', lines: ['blue'] },
  { id: 'st-kf-library', lat: 24.6904, lng: 46.6845, labelAr: 'مكتبة الملك فهد', labelEn: 'King Fahd Library', lines: ['blue'] },
  { id: 'st-moi', lat: 24.669, lng: 46.697, labelAr: 'وزارة الداخلية', labelEn: 'Ministry of Interior', lines: ['blue'] },
  { id: 'st-murabba', lat: 24.6515, lng: 46.7062, labelAr: 'المربع / الجوازات', labelEn: 'Al Murabba', lines: ['blue'] },
  { id: 'st-museum', lat: 24.6462, lng: 46.7108, labelAr: 'المتحف الوطني', labelEn: 'National Museum', lines: ['blue', 'green'], interchange: true },
  { id: 'st-batha', lat: 24.639, lng: 46.712, labelAr: 'البطحاء', labelEn: 'Al Batha', lines: ['blue'] },
  {
    id: 'st-qasr',
    lat: 24.6318,
    lng: 46.7134,
    labelAr: 'قصر الحكم',
    labelEn: 'Qasr Al Hokm',
    lines: ['blue', 'orange'],
    interchange: true,
    linkedDeviceId: 'dev-metro-sensor',
  },
  { id: 'st-skirinah', lat: 24.626, lng: 46.715, labelAr: 'سكيرينة', labelEn: 'Skirinah', lines: ['blue'] },
  { id: 'st-manfouhah', lat: 24.621, lng: 46.7165, labelAr: 'المنفوحة', labelEn: 'Al Manfouhah', lines: ['blue'] },
  { id: 'st-oud', lat: 24.614, lng: 46.719, labelAr: 'العود', labelEn: 'Al Oud', lines: ['blue'] },
  { id: 'st-mansourah', lat: 24.603, lng: 46.721, labelAr: 'المنصورة', labelEn: 'Al Mansourah', lines: ['blue'] },
  { id: 'st-azizia', lat: 24.593, lng: 46.724, labelAr: 'العزيزية', labelEn: 'Al Azizia', lines: ['blue'] },
  { id: 'st-dar-baida', lat: 24.585, lng: 46.726, labelAr: 'الدار البيضاء', labelEn: 'Ad Dar Al Baida', lines: ['blue'] },
  { id: 'st-transport', lat: 24.576, lng: 46.728, labelAr: 'مركز النقل العام', labelEn: 'Transport Center', lines: ['blue'] },

  // Red Line (Line 2)
  { id: 'st-ksu', lat: 24.722, lng: 46.618, labelAr: 'جامعة الملك سعود', labelEn: 'KSU', lines: ['red'] },
  {
    id: 'st-salman',
    lat: 24.7166,
    lng: 46.6388,
    labelAr: 'محطة واحة الملك سلمان',
    labelEn: 'King Salman Oasis',
    lines: ['red'],
    linkedDeviceId: 'dev-metro-salman',
  },
  { id: 'st-kacst', lat: 24.724, lng: 46.652, labelAr: 'المدينة التقنية', labelEn: 'Tech City', lines: ['red'] },
  { id: 'st-takhassusi', lat: 24.7275, lng: 46.6575, labelAr: 'التخصصي', labelEn: 'At Takhassusi', lines: ['red'] },
  { id: 'st-wurud2', lat: 24.734, lng: 46.67, labelAr: 'الورود ٢', labelEn: 'Al Wurud 2', lines: ['red'] },
  { id: 'st-ka-rd', lat: 24.737, lng: 46.679, labelAr: 'طريق الملك عبدالعزيز', labelEn: 'King Abdulaziz Rd', lines: ['red'] },
  { id: 'st-exhibition', lat: 24.7405, lng: 46.6885, labelAr: 'مركز المعارض / الوزارة', labelEn: 'Exhibition Center', lines: ['red', 'green'], interchange: true },
  { id: 'st-riyadh-exh', lat: 24.7445, lng: 46.701, labelAr: 'معارض الرياض', labelEn: 'Riyadh Exhibition', lines: ['red'] },
  { id: 'st-nuzha', lat: 24.7485, lng: 46.7145, labelAr: 'النزهة', labelEn: 'An Nuzhah', lines: ['red'] },
  { id: 'st-khalid-waleed', lat: 24.7525, lng: 46.727, labelAr: 'خالد بن الوليد', labelEn: 'Khalid bin Al Waleed', lines: ['red'] },
  { id: 'st-granada', lat: 24.756, lng: 46.739, labelAr: 'غرناطة', labelEn: 'Granada', lines: ['red'] },
  {
    id: 'st-hamra',
    lat: 24.7642,
    lng: 46.7645,
    labelAr: 'محطة الحمراء',
    labelEn: 'Al Hamra',
    lines: ['red', 'purple'],
    interchange: true,
    linkedDeviceId: 'dev-metro-cam',
  },
  { id: 'st-khaleej', lat: 24.77, lng: 46.783, labelAr: 'الخليج', labelEn: 'Al Khaleej', lines: ['red'] },
  { id: 'st-ishbiliyah', lat: 24.776, lng: 46.801, labelAr: 'إشبيلية', labelEn: 'Ishbiliyah', lines: ['red'] },
  { id: 'st-stadium', lat: 24.782, lng: 46.818, labelAr: 'مدينة الملك فهد الرياضية', labelEn: 'King Fahd Stadium', lines: ['red'] },

  // Orange Line (Line 3)
  { id: 'st-jeddah-rd', lat: 24.596, lng: 46.565, labelAr: 'طريق جدة', labelEn: 'Jeddah Rd', lines: ['orange'] },
  { id: 'st-madinah-rd', lat: 24.599, lng: 46.575, labelAr: 'طريق المدينة المنورة', labelEn: 'Al Madinah Rd', lines: ['orange'] },
  { id: 'st-orayja', lat: 24.602, lng: 46.584, labelAr: 'العريجاء', labelEn: 'Al Orayja', lines: ['orange'] },
  { id: 'st-tuwaiq', lat: 24.605, lng: 46.594, labelAr: 'طويق', labelEn: 'Tuwaiq', lines: ['orange'] },
  { id: 'st-suwaidi', lat: 24.609, lng: 46.609, labelAr: 'السويدي', labelEn: 'As Suwaidi', lines: ['orange'] },
  { id: 'st-shumaisi', lat: 24.614, lng: 46.625, labelAr: 'الشميسي / الدوحة', labelEn: 'Adh Dhahrah', lines: ['orange'] },
  { id: 'st-sultana', lat: 24.618, lng: 46.646, labelAr: 'سلطانة', labelEn: 'Sultana', lines: ['orange'] },
  { id: 'st-jaradiyah', lat: 24.622, lng: 46.668, labelAr: 'الجرادية', labelEn: 'Al Jaradiyah', lines: ['orange'] },
  { id: 'st-margab', lat: 24.634, lng: 46.72, labelAr: 'المرقب', labelEn: 'Al Margab', lines: ['orange'] },
  { id: 'st-hilla', lat: 24.637, lng: 46.728, labelAr: 'الحلة', labelEn: 'Al Hilla', lines: ['orange'] },
  { id: 'st-salhiyah', lat: 24.64, lng: 46.735, labelAr: 'الصالحية', labelEn: 'As Salhiyah', lines: ['orange'] },
  { id: 'st-railways', lat: 24.643, lng: 46.742, labelAr: 'الرياض / الملز', labelEn: 'Al Malaz', lines: ['orange'] },
  { id: 'st-industrial1', lat: 24.648, lng: 46.754, labelAr: 'الصناعية الأولى', labelEn: 'First Industrial', lines: ['orange'] },
  { id: 'st-rabwah', lat: 24.656, lng: 46.774, labelAr: 'الربوة', labelEn: 'Ar Rabwah', lines: ['orange'] },
  { id: 'st-haroon', lat: 24.663, lng: 46.788, labelAr: 'هارون الرشيد', labelEn: 'Haroon Al Rashid', lines: ['orange'] },
  { id: 'st-jazirah', lat: 24.671, lng: 46.802, labelAr: 'الجزيرة', labelEn: 'Al Jazirah', lines: ['orange'] },
  { id: 'st-naseem', lat: 24.682, lng: 46.818, labelAr: 'محطة النسيم', labelEn: 'An Naseem', lines: ['orange', 'purple'], interchange: true },
  { id: 'st-manar', lat: 24.689, lng: 46.836, labelAr: 'المنار', labelEn: 'Al Manar', lines: ['orange'] },
  { id: 'st-khashm', lat: 24.696, lng: 46.855, labelAr: 'خشم العان', labelEn: 'Khashm Al An', lines: ['orange'] },

  // Yellow Line (Line 4)
  { id: 'st-rabie', lat: 24.7755, lng: 46.672, labelAr: 'الربيع', labelEn: 'Ar Rabi', lines: ['yellow', 'purple'], interchange: true },
  { id: 'st-uthman', lat: 24.783, lng: 46.687, labelAr: 'طريق عثمان بن عفان', labelEn: 'Uthman bin Affan', lines: ['yellow', 'purple'], interchange: true },
  { id: 'st-sabic', lat: 24.791, lng: 46.702, labelAr: 'محطة سابك (SABIC)', labelEn: 'SABIC', lines: ['yellow', 'purple'], interchange: true },
  { id: 'st-pnu', lat: 24.835, lng: 46.726, labelAr: 'جامعة الأميرة نورة ١', labelEn: 'PNU 1', lines: ['yellow'] },
  { id: 'st-pnu2', lat: 24.852, lng: 46.722, labelAr: 'جامعة الأميرة نورة ٢', labelEn: 'PNU 2', lines: ['yellow'] },
  { id: 'st-airport-t5', lat: 24.922, lng: 46.706, labelAr: 'مطار الملك خالد · صالة ٥', labelEn: 'Airport T5', lines: ['yellow'] },
  { id: 'st-airport', lat: 24.942, lng: 46.702, labelAr: 'مطار الملك خالد · صالة ٣-٤', labelEn: 'Airport T3-T4', lines: ['yellow'] },
  { id: 'st-airport-t12', lat: 24.958, lng: 46.699, labelAr: 'مطار الملك خالد · صالة ١-٢', labelEn: 'Airport T1-T2', lines: ['yellow'] },

  // Green Line (Line 5)
  { id: 'st-salahuddin', lat: 24.733, lng: 46.69, labelAr: 'صلاح الدين', labelEn: 'Salahuddin', lines: ['green'] },
  { id: 'st-edu', lat: 24.726, lng: 46.692, labelAr: 'وزارة التعليم', labelEn: 'Ministry of Education', lines: ['green'] },
  { id: 'st-ka-hospital', lat: 24.719, lng: 46.694, labelAr: 'مستشفى الملك عبدالعزيز', labelEn: 'King Abdulaziz Hospital', lines: ['green'] },
  { id: 'st-sulaymaniyah', lat: 24.712, lng: 46.696, labelAr: 'السليمانية', labelEn: 'As Sulaymaniyah', lines: ['green'] },
  { id: 'st-salman-park', lat: 24.705, lng: 46.698, labelAr: 'حديقة الملك سلمان', labelEn: 'King Salman Park', lines: ['green'] },
  { id: 'st-dhubbat', lat: 24.698, lng: 46.7, labelAr: 'الضباط', labelEn: 'Ad Dhubbat', lines: ['green'] },
  { id: 'st-officers', lat: 24.688, lng: 46.703, labelAr: 'نادي الضباط', labelEn: 'Officers Club', lines: ['green'] },
  { id: 'st-gosi', lat: 24.676, lng: 46.705, labelAr: 'التأمينات الاجتماعية', labelEn: 'GOSI', lines: ['green'] },
  { id: 'st-wizarat', lat: 24.664, lng: 46.708, labelAr: 'الوزارات', labelEn: 'Al Wizarat', lines: ['green'] },
  { id: 'st-finance-complex', lat: 24.655, lng: 46.709, labelAr: 'مجمع الدوائر المالية', labelEn: 'Finance Complex', lines: ['green'] },

  // Purple Line (Line 6)
  { id: 'st-yarmouk', lat: 24.782, lng: 46.742, labelAr: 'اليرموك', labelEn: 'Al Yarmuk', lines: ['purple'] },
  { id: 'st-imam-saud', lat: 24.773, lng: 46.753, labelAr: 'طريق الإمام سعود', labelEn: 'Imam Saud Rd', lines: ['purple'] },
  { id: 'st-quds', lat: 24.754, lng: 46.773, labelAr: 'القدس', labelEn: 'Al Quds', lines: ['purple'] },
  { id: 'st-andalus', lat: 24.744, lng: 46.781, labelAr: 'الأندلس', labelEn: 'Al Andalus', lines: ['purple'] },
  { id: 'st-rawdah', lat: 24.733, lng: 46.789, labelAr: 'الروضة', labelEn: 'Ar Rawdah', lines: ['purple'] },
  { id: 'st-salam', lat: 24.722, lng: 46.798, labelAr: 'السلام', labelEn: 'As Salam', lines: ['purple'] },
  { id: 'st-khurais', lat: 24.703, lng: 46.808, labelAr: 'طريق خريص', labelEn: 'Khurais Rd', lines: ['purple'] },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeInvalidateSize(map: L.Map | null, container: HTMLElement | null) {
  if (!map || !container || !container.isConnected) return;
  try {
    map.invalidateSize({ pan: false });
  } catch {
    // Ignore transient resize errors if map is unmounting
  }
}

export const FacilityTopologyMap: React.FC<FacilityTopologyMapProps> = ({
  devices,
  vehicles = [],
  selectedDeviceId,
  selectedEnterprise = 'all',
  selectedCompany = 'all',
  selectedVehicleId = null,
  lang,
  isDark,
  incidentReport = null,
  resolutionFeedback = null,
  isSimulating = false,
  onSelectDevice,
  onSelectEnterprise,
  onSelectCompany,
  onSelectVehicle,
  onSimulateDeviceAttack,
  onIsolateDevice,
  onRestoreDevice,
  onDismissIncidentReport,
  compactLayout = false,
  prototypeMode = false,
}) => {
  const t = COPY[lang].topology;
  const fleetCopy = COPY[lang].fleet;
  const incidentCopy = COPY[lang].incident;
  const gateway =
    devices.find((d) => d.id === 'dev-gw-riyadh') ??
    devices.find((d) => d.category === 'Edge Gateway') ??
    devices[0] ??
    null;

  const [mapZoom, setMapZoom] = useState<number>(DEFAULT_ZOOM);
  const [isMapFullscreen, setIsMapFullscreen] = useState<boolean>(false);
  const [showMetroNetwork, setShowMetroNetwork] = useState<boolean>(false);
  const [activeMetroLine, setActiveMetroLine] = useState<MetroLineId | 'all'>('all');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const isDisposedRef = useRef<boolean>(false);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const metroCanvasRef = useRef<L.Canvas | null>(null);
  const metroLayerRef = useRef<L.LayerGroup | null>(null);
  const linksLayerRef = useRef<L.LayerGroup | null>(null);
  const landmarksLayerRef = useRef<L.LayerGroup | null>(null);
  const vehicleRoutesLayerRef = useRef<L.LayerGroup | null>(null);
  const vehiclesLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const deviceMarkersRef = useRef<Map<string, { marker: L.Marker; iconKey: string }>>(new Map());
  const vehicleMarkersRef = useRef<Map<string, { marker: L.Marker; iconKey: string }>>(new Map());
  const prevEnterpriseRef = useRef<EnterpriseId | 'all'>(selectedEnterprise);
  const lastFlownLiveKeyRef = useRef<string | null>(null);

  const devicesRef = useRef<IoTDevice[]>(devices);
  devicesRef.current = devices;

  const callbacksRef = useRef({
    onSelectDevice,
    onSelectEnterprise,
    onSelectVehicle,
  });
  callbacksRef.current = { onSelectDevice, onSelectEnterprise, onSelectVehicle };

  const devicesRenderKey = useMemo(
    () =>
      devices
        .map(
          (d) =>
            `${d.id}:${d.status}:${d.enterprise}:${d.isLiveEdge ? '1' : '0'}:${d.geoCoords.lat}:${d.geoCoords.lng}`
        )
        .join('|'),
    [devices]
  );

  const vehiclesRouteKey = useMemo(
    () => vehicles.map((v) => `${v.id}:${v.status}:${v.currentStep}`).join('|'),
    [vehicles]
  );

  const vehiclesRef = useRef<ConnectedVehicle[]>(vehicles);
  vehiclesRef.current = vehicles;

  const zoneDevices = useMemo(() => {
    if (selectedEnterprise === 'all') return [];
    return devices.filter((d) => d.enterprise === selectedEnterprise);
  }, [devices, selectedEnterprise]);

  // 1. Initialize Leaflet map with official OpenStreetMap Riyadh tiles (zero API keys or watermarks)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let isDisposed = false;
    isDisposedRef.current = false;

    const containerWithId = container as HTMLElement & { _leaflet_id?: number };
    if (containerWithId._leaflet_id) {
      delete containerWithId._leaflet_id;
    }

    const map = L.map(container, {
      center: RIYADH_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    const osmTiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    });

    osmTiles.addTo(map);
    tileLayerRef.current = osmTiles;

    const metroRenderer = L.canvas({ padding: 0.45 });
    const metroGroup = L.layerGroup().addTo(map);
    const linksGroup = L.layerGroup().addTo(map);
    const landmarksGroup = L.layerGroup().addTo(map);
    const vehicleRoutesGroup = L.layerGroup().addTo(map);
    const vehiclesGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      if (!isDisposed) {
        try {
          setMapZoom(Math.round(map.getZoom()));
        } catch {
          // Ignore transient getZoom error during teardown
        }
      }
    });

    mapRef.current = map;
    metroCanvasRef.current = metroRenderer;
    metroLayerRef.current = metroGroup;
    linksLayerRef.current = linksGroup;
    landmarksLayerRef.current = landmarksGroup;
    vehicleRoutesLayerRef.current = vehicleRoutesGroup;
    vehiclesLayerRef.current = vehiclesGroup;
    markersLayerRef.current = markersGroup;

    const t1 = window.setTimeout(() => {
      if (!isDisposed) safeInvalidateSize(map, container);
    }, 60);
    const t2 = window.setTimeout(() => {
      if (!isDisposed) safeInvalidateSize(map, container);
    }, 260);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!isDisposed) safeInvalidateSize(map, container);
      });
      resizeObserver.observe(container);
    }

    const handleWindowResize = () => {
      if (!isDisposed) safeInvalidateSize(map, container);
    };
    window.addEventListener('resize', handleWindowResize);

    return () => {
      isDisposed = true;
      isDisposedRef.current = true;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      deviceMarkersRef.current.forEach(({ marker }) => {
        try {
          marker.closeTooltip();
          marker.unbindTooltip();
        } catch {
          // Ignore tooltip cleanup error
        }
      });
      deviceMarkersRef.current.clear();
      vehicleMarkersRef.current.forEach(({ marker }) => {
        try {
          marker.closeTooltip();
          marker.unbindTooltip();
        } catch {
          // Ignore tooltip cleanup error
        }
      });
      vehicleMarkersRef.current.clear();
      try {
        map.stop();
        map.remove();
      } catch {
        // Ignore teardown error if DOM was already detached
      }
      mapRef.current = null;
      tileLayerRef.current = null;
      metroCanvasRef.current = null;
      metroLayerRef.current = null;
      linksLayerRef.current = null;
      landmarksLayerRef.current = null;
      vehicleRoutesLayerRef.current = null;
      vehiclesLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // 2. Refresh map canvas dimensions cleanly on theme / fullscreen toggles & ESC support
  useEffect(() => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    const t1 = window.setTimeout(() => safeInvalidateSize(map, container), 50);
    const t2 = window.setTimeout(() => safeInvalidateSize(map, container), 240);

    if (!isMapFullscreen) {
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMapFullscreen(false);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMapFullscreen, isDark, selectedEnterprise]);

  // 3. Smoothly zoom & focus onto selected Riyadh zone when selection changes
  useEffect(() => {
    const prevZone = prevEnterpriseRef.current;
    prevEnterpriseRef.current = selectedEnterprise;
    if (prevZone === selectedEnterprise && selectedEnterprise === 'all') {
      return;
    }

    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || !container.isConnected) return;

    try {
      safeInvalidateSize(map, container);
      const size = map.getSize();
      if (size.x <= 0 || size.y <= 0) return;

      map.stop();

      if (selectedEnterprise === 'all') {
        map.flyTo(RIYADH_CENTER, DEFAULT_ZOOM, { duration: 0.5 });
        return;
      }

      if (selectedEnterprise === 'kafd') {
        map.flyTo([24.7649, 46.6406], 14, { duration: 0.55 });
        return;
      }

      const targetDevs = devicesRef.current.filter((d) => d.enterprise === selectedEnterprise);
      if (targetDevs.length > 0) {
        const bounds = L.latLngBounds(targetDevs.map((d) => [d.geoCoords.lat, d.geoCoords.lng]));
        map.flyToBounds(bounds, {
          padding: [88, 88],
          maxZoom:
            selectedEnterprise === 'sabic' ||
            selectedEnterprise === 'aramco-energy' ||
            selectedEnterprise === 'healthcare'
              ? 14
              : selectedEnterprise === 'metro'
              ? 12
              : 13,
          duration: 0.55,
        });
      }
    } catch {
      // Ignore transient Leaflet animation errors if map size is settling
    }
  }, [selectedEnterprise]);

  useEffect(() => {
    const mapObj = mapRef.current;
    const container = mapContainerRef.current;
    if (!mapObj || !container || !container.isConnected) return;
    const target = devices.find((d) => d.isLiveEdge || d.id === 'Lamar-iPhone');
    const lat = target?.geoCoords?.lat;
    const lng = target?.geoCoords?.lng;
    if (!target || typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
      return;
    }
    const nextLiveKey = `${target.id}:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    if (lastFlownLiveKeyRef.current === nextLiveKey) return;
    lastFlownLiveKeyRef.current = nextLiveKey;
    try {
      mapObj.flyTo([lat, lng], 15, { duration: 0.65 });
    } catch {
      // Ignore transient flyTo error
    }
  }, [devices]);

  // 4. Render Real Riyadh Metro 6 Lines & 88 Stations ONLY when user toggles showMetroNetwork
  useEffect(() => {
    const group = metroLayerRef.current;
    const renderer = metroCanvasRef.current ?? undefined;
    if (!group) return;
    group.clearLayers();

    if (!showMetroNetwork) {
      return;
    }

    const isMetroSelected = selectedEnterprise === 'metro' || activeMetroLine !== 'all';

    RIYADH_METRO_LINES.forEach((line) => {
      const isFocusedLine = activeMetroLine === 'all' || activeMetroLine === line.id;
      L.polyline(line.coords, {
        renderer,
        color: isDark ? '#0F1116' : '#FFFFFF',
        weight: isFocusedLine ? (isMetroSelected ? 6 : 4.4) : 2.8,
        opacity: isFocusedLine ? 0.85 : 0.25,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(group);

      L.polyline(line.coords, {
        renderer,
        color: isDark ? line.darkColor : line.lightColor,
        weight: isFocusedLine ? (isMetroSelected ? 3.8 : 2.5) : 1.6,
        opacity: isFocusedLine ? (isMetroSelected ? 0.96 : 0.86) : 0.22,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(group);
    });

    METRO_STATION_STOPS.forEach((st) => {
      const matchesLine = activeMetroLine === 'all' || st.lines.includes(activeMetroLine);
      const stationName = lang === 'ar' ? st.labelAr : st.labelEn;
      const lineNames = st.lines
        .map((id) => {
          const spec = RIYADH_METRO_LINES.find((l) => l.id === id);
          return spec ? (lang === 'ar' ? spec.nameAr : spec.nameEn) : id;
        })
        .join(' · ');

      const marker = L.circleMarker([st.lat, st.lng], {
        renderer,
        radius: !matchesLine ? 2.5 : st.interchange ? 5 : 3.6,
        color: isDark ? '#2DD4BF' : '#0F172A',
        weight: st.interchange ? 1.8 : 1.2,
        opacity: matchesLine ? 0.95 : 0.22,
        fillColor: isDark ? '#080B10' : '#FFFFFF',
        fillOpacity: matchesLine ? 1 : 0.25,
      }).addTo(group);

      marker.on('click', () => {
        if (st.linkedDeviceId) {
          callbacksRef.current.onSelectDevice(st.linkedDeviceId);
        }
        window.requestAnimationFrame(() => {
          if (isDisposedRef.current) return;
          try {
            if (group.hasLayer(marker) && mapRef.current) {
              marker.openTooltip();
            }
          } catch {
            // Ignore transient tooltip error if layer unmounted
          }
        });
      });

      if (matchesLine) {
        marker.bindTooltip(`${escapeHtml(stationName)} (${escapeHtml(lineNames)})`, {
          permanent: false,
          direction: 'top',
          offset: [0, -6],
          className: 'morqab-radar-tooltip',
        });
      }
    });
  }, [activeMetroLine, isDark, lang, selectedEnterprise, showMetroNetwork]);

  // 5. Render Telemetry Mesh Links between Edge Devices & Central Riyadh Hub (only rebuild on structural/status changes)
  useEffect(() => {
    const group = linksLayerRef.current;
    const currentDevices = devicesRef.current;
    const currentGateway =
      currentDevices.find((d) => d.id === 'dev-gw-riyadh') ??
      currentDevices.find((d) => d.category === 'Edge Gateway') ??
      currentDevices[0] ??
      null;
    if (!group || !currentGateway) return;
    group.clearLayers();

    const gx = currentGateway.geoCoords.lat;
    const gy = currentGateway.geoCoords.lng;

    currentDevices
      .filter((d) => d.id !== currentGateway.id)
      .forEach((node) => {
        const isAlert = node.status === 'alert';
        const isIsolated = node.status === 'isolated';
        const isFilteredOut =
          selectedEnterprise !== 'all' &&
          node.enterprise !== selectedEnterprise &&
          !isAlert &&
          node.id !== selectedDeviceId;

        const color = isAlert
          ? isDark
            ? '#F87171'
            : '#DC2626'
          : isIsolated
          ? isDark
            ? '#FB7185'
            : '#BE123C'
          : isDark
          ? '#34D399'
          : '#047857';

        L.polyline(
          [
            [node.geoCoords.lat, node.geoCoords.lng],
            [gx, gy],
          ],
          {
            color,
            weight: isAlert ? 2.8 : 1.6,
            opacity: isFilteredOut ? 0.14 : isAlert ? 0.92 : isIsolated ? 0.78 : 0.42,
            dashArray: isIsolated ? '6, 5' : isAlert ? '7, 4' : undefined,
          }
        ).addTo(group);
      });
  }, [devicesRenderKey, gateway?.id, isDark, selectedDeviceId, selectedEnterprise]);

  // 6. Keep map canvas uncluttered (no permanent floating zone badges)
  useEffect(() => {
    const group = landmarksLayerRef.current;
    if (!group) return;
    group.clearLayers();
  }, [isDark, lang]);

  // 7. Reconcile the 24 Critical Sites as Persistent Radar Dots (no full teardown on click or pps tick)
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;

    const existingMap = deviceMarkersRef.current;
    const activeIds = new Set(devices.map((d) => d.id));

    existingMap.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        try {
          entry.marker.closeTooltip();
          entry.marker.unbindTooltip();
          group.removeLayer(entry.marker);
        } catch {
          // Ignore stale layer removal error
        }
        existingMap.delete(id);
      }
    });

    devices.forEach((node) => {
      const isSelected = node.id === selectedDeviceId;
      const isAlert = node.status === 'alert';
      const isIsolated = node.status === 'isolated';
      const isGw = node.id === 'dev-gw-riyadh' || node.category === 'Edge Gateway';
      const isFilteredOut =
        selectedEnterprise !== 'all' &&
        node.enterprise !== selectedEnterprise &&
        !isAlert &&
        !isSelected &&
        !isGw;

      const shortName =
        SHORT_DEVICE_NAMES[node.id]?.[lang] ?? (lang === 'ar' ? node.nameAr : node.name);

      const statusWord = isAlert
        ? lang === 'ar'
          ? 'تهديد مرصود'
          : 'Threat Alert'
        : isIsolated
        ? lang === 'ar'
          ? 'معزول شبكياً'
          : 'Isolated'
        : lang === 'ar'
        ? 'يعمل بأمان'
        : 'Secure';

      const dotColor = isAlert ? '#F43F5E' : isIsolated ? '#FB7185' : '#10B981';
      const dotSize = isAlert ? 14 : isGw || isSelected ? 12 : 9;
      const boxSize = 34;
      const pulseClass = isAlert
        ? 'morqab-radar-pulse-threat'
        : isIsolated
        ? ''
        : 'morqab-radar-pulse-safe';
      const ringShadow = isAlert ? 'rgba(244,63,94,0.28)' : isIsolated ? 'rgba(251,113,133,0.22)' : 'rgba(16,185,129,0.22)';
      const iconKey = `${node.status}:${isSelected}:${isFilteredOut}:${isGw}`;

      const buildIcon = () =>
        L.divIcon({
          className: 'morqab-radar-pin',
          iconSize: [boxSize, boxSize],
          iconAnchor: [boxSize / 2, boxSize / 2],
          html: `
            <div style="position:relative;width:${boxSize}px;height:${boxSize}px;display:flex;align-items:center;justify-content:center;opacity:${isFilteredOut ? '0.28' : '1'};cursor:pointer;">
              ${
                isAlert
                  ? `<span class="morqab-radar-shockwave" style="position:absolute;width:${dotSize + 8}px;height:${dotSize + 8}px;border-radius:9999px;border:1.5px solid #F43F5E;pointer-events:none;"></span>`
                  : ''
              }
              <span class="${pulseClass}" style="position:absolute;width:${dotSize + 4}px;height:${dotSize + 4}px;border-radius:9999px;background:${dotColor};opacity:0.32;pointer-events:none;"></span>
              <span style="position:relative;width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:${dotColor};border:${isSelected ? '2px solid #FFFFFF' : '1.5px solid rgba(255,255,255,0.88)'};box-shadow:0 0 0 3px ${ringShadow};display:block;"></span>
              ${
                isSelected
                  ? `<span style="position:absolute;inset:3px;border-radius:9999px;border:1px solid ${dotColor};opacity:0.8;pointer-events:none;"></span>`
                  : ''
              }
            </div>
          `,
        });

      const zoneName = lang === 'ar' ? node.facilityZoneAr : node.facilityZone;
      const ppsLabel = lang === 'ar' ? 'حزمة/ث' : 'pps';
      const tooltipHtml = `
        <div dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="min-width:190px;padding:3px 2px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span style="font-weight:700;font-size:12px;line-height:1.3;">${node.isLiveEdge ? '<span style="color:#2DD4BF;font-family:monospace;">● LIVE </span>' : ''}${escapeHtml(shortName)}</span>
            <span style="font-weight:700;font-size:11px;color:${dotColor};white-space:nowrap;">${escapeHtml(statusWord)}</span>
          </div>
          <div style="font-size:10.5px;opacity:0.75;margin-top:2px;">${escapeHtml(zoneName)}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;padding-top:5px;border-top:1px solid rgba(148,163,184,0.22);font-size:11px;font-family:monospace;">
            <span dir="ltr">${escapeHtml(node.ipAddress)}</span>
            <span style="font-weight:700;">${node.packetRatePps} ${escapeHtml(ppsLabel)}</span>
          </div>
        </div>
      `;

      const existing = existingMap.get(node.id);
      const nextZ = isAlert ? 950 : isSelected ? 750 : 350;

      if (existing) {
        try {
          existing.marker.setLatLng([node.geoCoords.lat, node.geoCoords.lng]);
          if (existing.iconKey !== iconKey) {
            existing.marker.setIcon(buildIcon());
            existing.iconKey = iconKey;
          }
          existing.marker.setZIndexOffset(nextZ);
          if (existing.marker.getTooltip()) {
            existing.marker.setTooltipContent(tooltipHtml);
          }
        } catch {
          // Ignore transient update errors
        }
        return;
      }

      const marker = L.marker([node.geoCoords.lat, node.geoCoords.lng], {
        icon: buildIcon(),
        zIndexOffset: nextZ,
      }).addTo(group);

      marker.bindTooltip(tooltipHtml, {
        permanent: false,
        direction: 'top',
        offset: [0, -12],
        className: 'morqab-radar-tooltip',
      });

      marker.on('click', () => {
        callbacksRef.current.onSelectDevice(node.id);
        window.requestAnimationFrame(() => {
          if (isDisposedRef.current) return;
          try {
            if (group.hasLayer(marker) && mapRef.current) {
              marker.openTooltip();
            }
          } catch {
            // Ignore transient tooltip error
          }
        });
      });

      existingMap.set(node.id, { marker, iconKey });
    });
  }, [devices, isDark, lang, selectedDeviceId, selectedEnterprise]);

  // 8a. Render Company Routes & Numbered Checkpoints (1 -> 2 -> 3 -> 4) only when status/step/selection changes
  useEffect(() => {
    const group = vehicleRoutesLayerRef.current;
    if (!group) return;
    group.clearLayers();

    const currentVehicles = vehiclesRef.current;
    const filteredVehicles =
      selectedCompany === 'all'
        ? currentVehicles
        : currentVehicles.filter((v) => v.companyId === selectedCompany);

    const activeRouteVehicles = filteredVehicles.filter(
      (v) =>
        v.id === selectedVehicleId ||
        v.status === 'alert' ||
        (selectedCompany !== 'all' && v.companyId === selectedCompany)
    );

    activeRouteVehicles.forEach((veh) => {
      const companyMeta = FLEET_COMPANIES.find((c) => c.id === veh.companyId);
      const routeColor =
        veh.status === 'alert'
          ? isDark
            ? '#F43F5E'
            : '#DC2626'
          : veh.status === 'isolated'
          ? isDark
            ? '#FB7185'
            : '#BE123C'
          : isDark
          ? companyMeta?.darkColor ?? '#38BDF8'
          : companyMeta?.color ?? '#0284C7';

      const loopCoords: [number, number][] = [
        ...veh.checkpoints.map((c) => [c.lat, c.lng] as [number, number]),
        [veh.checkpoints[0].lat, veh.checkpoints[0].lng],
      ];

      L.polyline(loopCoords, {
        color: routeColor,
        weight: veh.id === selectedVehicleId || veh.status === 'alert' ? 3 : 2,
        opacity: veh.id === selectedVehicleId || veh.status === 'alert' ? 0.85 : 0.5,
        dashArray: veh.status === 'isolated' ? '5, 6' : '8, 5',
      }).addTo(group);

      const showCheckpoints =
        veh.id === selectedVehicleId ||
        veh.status === 'alert' ||
        (selectedCompany !== 'all' && activeRouteVehicles[0]?.id === veh.id);

      if (showCheckpoints) {
        veh.checkpoints.forEach((cp) => {
          const isCurrent = cp.step === veh.currentStep;
          const cpBg = isCurrent
            ? routeColor
            : isDark
            ? '#111622'
            : '#FFFFFF';
          const cpText = isCurrent ? '#FFFFFF' : isDark ? '#F1F5F9' : '#0F172A';
          const cpIcon = L.divIcon({
            className: 'merqab-checkpoint-pin',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
            html: `
              <div style="width:22px;height:22px;border-radius:9999px;background:${cpBg};border:1.5px solid ${routeColor};color:${cpText};font-size:10.5px;font-weight:700;font-family:monospace;display:flex;align-items:center;justify-content:center;">
                ${cp.step}
              </div>
            `,
          });
          const cpMarker = L.marker([cp.lat, cp.lng], {
            icon: cpIcon,
            zIndexOffset: isCurrent ? 720 : 620,
          }).addTo(group);
          cpMarker.bindTooltip(
            `${cp.step}. ${escapeHtml(lang === 'ar' ? cp.labelAr : cp.labelEn)}`,
            { direction: 'top', offset: [0, -10], className: 'morqab-radar-tooltip' }
          );
        });
      }
    });
  }, [vehiclesRouteKey, selectedCompany, selectedVehicleId, isDark, lang]);

  // 8b. Smoothly Reconcile Live Moving Connected Vehicle Markers In-Place (zero 450ms teardown crashes)
  useEffect(() => {
    const group = vehiclesLayerRef.current;
    if (!group) return;

    const filteredVehicles =
      selectedCompany === 'all'
        ? vehicles
        : vehicles.filter((v) => v.companyId === selectedCompany);

    const existingMap = vehicleMarkersRef.current;
    const activeIds = new Set(filteredVehicles.map((v) => v.id));

    existingMap.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        try {
          entry.marker.closeTooltip();
          entry.marker.unbindTooltip();
          group.removeLayer(entry.marker);
        } catch {
          // Ignore stale layer removal error
        }
        existingMap.delete(id);
      }
    });

    filteredVehicles.forEach((veh) => {
      const isAlert = veh.status === 'alert';
      const isIsolated = veh.status === 'isolated';
      const isSelected = veh.id === selectedVehicleId;

      const dotColor = isAlert ? '#F43F5E' : isIsolated ? '#FB7185' : '#10B981';
      const dotSize = isAlert ? 13 : isSelected ? 11 : 9;
      const boxSize = 30;
      const pulseClass = isAlert
        ? 'morqab-radar-pulse-threat'
        : isIsolated
        ? ''
        : 'morqab-radar-pulse-safe';
      const ringShadow = isAlert ? 'rgba(244,63,94,0.28)' : isIsolated ? 'rgba(251,113,133,0.22)' : 'rgba(16,185,129,0.22)';
      const iconKey = `${veh.status}:${isSelected}`;

      const buildIcon = () =>
        L.divIcon({
          className: 'morqab-radar-pin',
          iconSize: [boxSize, boxSize],
          iconAnchor: [boxSize / 2, boxSize / 2],
          html: `
            <div style="position:relative;width:${boxSize}px;height:${boxSize}px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
              ${
                isAlert
                  ? `<span class="morqab-radar-shockwave" style="position:absolute;width:${dotSize + 8}px;height:${dotSize + 8}px;border-radius:9999px;border:1.5px solid #F43F5E;pointer-events:none;"></span>`
                  : ''
              }
              <span class="${pulseClass}" style="position:absolute;width:${dotSize + 4}px;height:${dotSize + 4}px;border-radius:9999px;background:${dotColor};opacity:0.32;pointer-events:none;"></span>
              <span style="position:relative;width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:${dotColor};border:${isSelected ? '2px solid #FFFFFF' : '1.5px solid rgba(255,255,255,0.88)'};box-shadow:0 0 0 3px ${ringShadow};display:block;"></span>
            </div>
          `,
        });

      const vehName = lang === 'ar' ? veh.nameAr : veh.nameEn;
      const compName = lang === 'ar' ? veh.companyNameAr : veh.companyNameEn;
      const roadName = lang === 'ar' ? veh.roadNameAr : veh.roadNameEn;
      const vehTooltipHtml = `
        <div dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="min-width:190px;padding:3px 2px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span style="font-weight:700;font-size:12px;">${escapeHtml(vehName)}</span>
            <span dir="ltr" style="font-family:monospace;font-size:10.5px;color:${dotColor};font-weight:700;">${escapeHtml(veh.unitCode)}</span>
          </div>
          <div style="font-size:10.5px;opacity:0.78;margin-top:2px;">${escapeHtml(compName)} · ${escapeHtml(roadName)}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:5px;padding-top:4px;border-top:1px solid rgba(148,163,184,0.22);font-size:10.5px;font-family:monospace;">
            <span>${veh.speedKmh} km/h</span>
            <span dir="ltr">${escapeHtml(veh.ipAddress)}</span>
          </div>
        </div>
      `;

      const existing = existingMap.get(veh.id);
      const nextZ = isAlert ? 950 : isSelected ? 820 : 660;

      if (existing) {
        try {
          existing.marker.setLatLng([veh.geoCoords.lat, veh.geoCoords.lng]);
          if (existing.iconKey !== iconKey) {
            existing.marker.setIcon(buildIcon());
            existing.iconKey = iconKey;
          }
          existing.marker.setZIndexOffset(nextZ);
          if (existing.marker.getTooltip()) {
            existing.marker.setTooltipContent(vehTooltipHtml);
          }
        } catch {
          // Ignore transient position update error
        }
        return;
      }

      const marker = L.marker([veh.geoCoords.lat, veh.geoCoords.lng], {
        icon: buildIcon(),
        zIndexOffset: nextZ,
      }).addTo(group);

      marker.bindTooltip(vehTooltipHtml, {
        permanent: false,
        direction: 'top',
        offset: [0, -10],
        className: 'morqab-radar-tooltip',
      });

      marker.on('click', () => {
        callbacksRef.current.onSelectVehicle?.(veh.id);
        callbacksRef.current.onSelectDevice(veh.id);
        window.requestAnimationFrame(() => {
          if (isDisposedRef.current) return;
          try {
            if (group.hasLayer(marker) && mapRef.current) {
              marker.openTooltip();
            }
          } catch {
            // Ignore transient tooltip error
          }
        });
      });

      existingMap.set(veh.id, { marker, iconKey });
    });
  }, [vehicles, selectedCompany, selectedVehicleId, isDark, lang]);

  const alertVeh = vehicles.find((v) => v.status === 'alert');
  const alertDev = devices.find((d) => d.status === 'alert');
  const isolatedDev = devices.find((d) => d.status === 'isolated');
  const isolatedVeh = vehicles.find((v) => v.status === 'isolated');
  const selectedDev = devices.find((d) => d.id === selectedDeviceId) ?? gateway;

  const filteredVehiclesList = useMemo(() => {
    if (selectedCompany === 'all') return vehicles;
    return vehicles.filter((v) => v.companyId === selectedCompany);
  }, [vehicles, selectedCompany]);

  const focusedVehicle = useMemo(() => {
    if (selectedVehicleId) {
      const m = vehicles.find((v) => v.id === selectedVehicleId);
      if (m) return m;
    }
    if (alertVeh) return alertVeh;
    if (selectedCompany !== 'all') {
      return filteredVehiclesList[0] ?? null;
    }
    return null;
  }, [alertVeh, filteredVehiclesList, selectedCompany, selectedVehicleId, vehicles]);

  const handleZoneToggle = (zoneId: EnterpriseId | 'all') => {
    if (!onSelectEnterprise) return;
    if (zoneId === 'all') {
      onSelectEnterprise('all');
      return;
    }
    onSelectEnterprise(selectedEnterprise === zoneId ? 'all' : zoneId);
  };

  const handleZoomIn = () => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || !container.isConnected) return;
    try {
      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        map.zoomIn();
      }
    } catch {
      // Ignore transient zoom error
    }
  };

  const handleZoomOut = () => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || !container.isConnected) return;
    try {
      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        map.zoomOut();
      }
    } catch {
      // Ignore transient zoom error
    }
  };

  const handleResetView = () => {
    setActiveMetroLine('all');
    if (selectedEnterprise !== 'all' && onSelectEnterprise) {
      onSelectEnterprise('all');
    } else if (mapRef.current && mapContainerRef.current?.isConnected) {
      try {
        const size = mapRef.current.getSize();
        if (size.x > 0 && size.y > 0) {
          mapRef.current.stop();
          mapRef.current.flyTo(RIYADH_CENTER, DEFAULT_ZOOM, { duration: 0.5 });
        }
      } catch {
        // Ignore transient flyTo error
      }
    }
  };

  const handleToggleMetroLine = (lineId: MetroLineId | 'all') => {
    const nextLine = lineId === 'all' ? 'all' : activeMetroLine === lineId ? 'all' : lineId;
    setShowMetroNetwork(true);
    setActiveMetroLine(nextLine);
    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || !container.isConnected) return;
    try {
      const size = map.getSize();
      if (size.x <= 0 || size.y <= 0) return;
      map.stop();
      if (nextLine === 'all') {
        map.flyTo(RIYADH_CENTER, DEFAULT_ZOOM, { duration: 0.5 });
        return;
      }
      const spec = RIYADH_METRO_LINES.find((l) => l.id === nextLine);
      if (spec) {
        const bounds = L.latLngBounds(spec.coords);
        map.flyToBounds(bounds, { padding: [56, 56], maxZoom: 13, duration: 0.55 });
      }
    } catch {
      // Ignore transient flyTo error
    }
  };

  const metroLegendItems = RIYADH_METRO_LINES.map((line) => ({
    key: line.id,
    color: isDark ? line.darkColor : line.lightColor,
    ar: line.nameAr,
    en: line.nameEn,
  }));

  const operationalSafeCount = devices.filter((d) => d.status === 'normal').length;
  const totalFacilitiesCount = devices.length;

  return (
    <section
      className={
        isMapFullscreen
          ? 'fixed inset-0 z-50 bg-white dark:bg-[#080B10] flex flex-col overflow-hidden'
          : prototypeMode
          ? 'h-full w-full flex flex-col bg-white dark:bg-[#080B10] overflow-hidden'
          : 'bg-white dark:bg-[#0D121A] border border-slate-200 dark:border-[#1A212D] rounded-md overflow-hidden flex flex-col'
      }
    >
      {/* Header / Presentation Bar */}
      <div
        className={`px-4 border-b border-slate-200 dark:border-[#1A212D] ${
          isMapFullscreen
            ? 'py-2.5 bg-white/95 dark:bg-[#080B10]/95 space-y-2'
            : prototypeMode
            ? 'py-2.5 bg-white dark:bg-[#0D121A] space-y-2'
            : 'py-4 sm:px-5 space-y-3'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-[#E6EDF3] flex items-center gap-2">
                {isMapFullscreen && (
                  <span className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                    {COPY[lang].brand} ·
                  </span>
                )}
                <span>{t.title}</span>
              </h2>
              {!prototypeMode && (
                <p className="text-xs text-slate-500 dark:text-[#7D8590] mt-0.5">
                  {alertDev
                    ? `${t.alertActiveBanner} ${lang === 'ar' ? alertDev.nameAr : alertDev.name}`
                    : alertVeh
                    ? `${t.alertActiveBanner} ${lang === 'ar' ? alertVeh.nameAr : alertVeh.nameEn}`
                    : isolatedDev
                    ? `${t.isolatedActiveBanner} ${lang === 'ar' ? isolatedDev.nameAr : isolatedDev.name}`
                    : isolatedVeh
                    ? `${t.isolatedActiveBanner} ${lang === 'ar' ? isolatedVeh.nameAr : isolatedVeh.nameEn}`
                    : t.allNormalBanner}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-[#7D8590]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981] inline-block" aria-hidden="true" />
              <span>{t.normalLink}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#E11D48] inline-block" aria-hidden="true" />
              <span>{t.alertLink}</span>
            </span>
            {!prototypeMode && (
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                <span
                  className="w-2.5 h-0.5 border-t border-dashed border-amber-500 inline-block"
                  aria-hidden="true"
                />
                <span>{t.isolatedLink}</span>
              </span>
            )}

            {isMapFullscreen && onSimulateDeviceAttack && (
              <button
                type="button"
                disabled={isSimulating}
                onClick={() => onSimulateDeviceAttack()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{COPY[lang].simulateCta}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowMetroNetwork((v) => !v)}
              aria-pressed={showMetroNetwork}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showMetroNetwork
                  ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                  : 'bg-slate-50 dark:bg-[#080B10] text-slate-700 dark:text-[#E6EDF3] border-slate-200 dark:border-[#1A212D] hover:bg-slate-100 dark:hover:bg-[#131B26]'
              }`}
            >
              <span>{lang === 'ar' ? 'مسارات قطار الرياض' : 'Riyadh Metro Routes'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMapFullscreen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isMapFullscreen
                  ? 'bg-[#E11D48]/10 text-rose-700 dark:text-rose-300 border-[#E11D48]/40 hover:bg-[#E11D48]/20'
                  : 'bg-slate-50 dark:bg-[#080B10] text-slate-700 dark:text-[#E6EDF3] border-slate-200 dark:border-[#1A212D] hover:bg-slate-100 dark:hover:bg-[#131B26]'
              }`}
            >
              {isMapFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.exitMapOnly}</span>
                  <span dir="ltr" className="text-[10px] font-mono opacity-75">
                    ({t.escHint})
                  </span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.mapOnlyMode}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Riyadh Zone Filter Strip */}
        {onSelectEnterprise && (
          <div className="flex flex-wrap items-center gap-1.5">
            {ZONE_BUTTONS.map((zKey) => {
              const isActive = selectedEnterprise === zKey;
              const label =
                zKey === 'all' ? fleetCopy.allEnterprises : fleetCopy.enterprises[zKey];
              const hasAlert =
                zKey === 'all'
                  ? devices.some((d) => d.status === 'alert')
                  : devices.some((d) => d.enterprise === zKey && d.status === 'alert');
              const hasIsolated =
                zKey === 'all'
                  ? devices.some((d) => d.status === 'isolated')
                  : devices.some((d) => d.enterprise === zKey && d.status === 'isolated');

              return (
                <button
                  key={zKey}
                  type="button"
                  onClick={() => handleZoneToggle(zKey)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                      : 'bg-slate-50 dark:bg-[#080B10] text-slate-600 dark:text-[#7D8590] border-slate-200 dark:border-[#1A212D] hover:text-slate-900 dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  {hasAlert ? (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#E11D48]"
                      aria-hidden="true"
                    />
                  ) : hasIsolated ? (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Connected Fleet / Company Selector Strip (Full Map Tab Only) */}
        {!prototypeMode && vehicles.length > 0 && onSelectCompany && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-[#1A212D]">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-[#7D8590] me-1">
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'أساطيل المركبات:' : 'Connected Fleets:'}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectCompany('all');
                onSelectVehicle?.(null);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCompany === 'all'
                  ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                  : 'bg-slate-50 dark:bg-[#080B10] text-slate-600 dark:text-[#7D8590] border-slate-200 dark:border-[#1A212D] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'ar' ? `جميع الأساطيل (${vehicles.length})` : `All Fleets (${vehicles.length})`}
            </button>
            {FLEET_COMPANIES.map((comp) => {
              const isCompActive = selectedCompany === comp.id;
              const compVehicles = vehicles.filter((v) => v.companyId === comp.id);
              const compAlert = compVehicles.some((v) => v.status === 'alert');
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => {
                    const nextComp = isCompActive ? 'all' : comp.id;
                    onSelectCompany(nextComp);
                    if (nextComp === 'all') {
                      onSelectVehicle?.(null);
                    } else if (compVehicles[0]) {
                      onSelectVehicle?.(compVehicles[0].id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompActive
                      ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                      : 'bg-slate-50 dark:bg-[#080B10] text-slate-600 dark:text-[#7D8590] border-slate-200 dark:border-[#1A212D] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: compAlert ? '#E11D48' : isDark ? comp.darkColor : comp.color }}
                    aria-hidden="true"
                  />
                  <span>{lang === 'ar' ? comp.nameAr : comp.nameEn}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Real-World Interactive Riyadh Street & District Map (OpenStreetMap Tactical View) */}
      <div
        dir="ltr"
        className={`relative isolate z-10 w-full overflow-hidden bg-slate-100 dark:bg-[#080B10] ${
          isMapFullscreen || prototypeMode
            ? 'flex-1 min-h-[340px]'
            : compactLayout
            ? 'h-[450px] sm:h-[500px] min-h-[450px]'
            : 'h-[560px] sm:h-[640px] min-h-[540px]'
        }`}
      >
        {/* Flat Dark-Slate Threat Notification Overlay inside Fullscreen Map Mode */}
        {isMapFullscreen && (alertDev || alertVeh) && (
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-xl z-[800] bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] border-s-2 border-s-[#F43F5E] text-slate-900 dark:text-slate-100 rounded-md px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertOctagon className="w-4 h-4 text-[#F43F5E] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs sm:text-sm font-semibold">
                  {incidentCopy.redAlertTitlePrefix}{' '}
                  {alertDev
                    ? lang === 'ar'
                      ? `${alertDev.enterpriseNameAr} · ${alertDev.facilityZoneAr}`
                      : `${alertDev.enterpriseName} · ${alertDev.facilityZone}`
                    : alertVeh
                    ? lang === 'ar'
                      ? `${alertVeh.companyNameAr} · ${alertVeh.roadNameAr}`
                      : `${alertVeh.companyNameEn} · ${alertVeh.roadNameEn}`
                    : ''}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {alertDev
                    ? lang === 'ar'
                      ? alertDev.nameAr
                      : alertDev.name
                    : alertVeh
                    ? lang === 'ar'
                      ? alertVeh.nameAr
                      : alertVeh.nameEn
                    : ''}{' '}
                  · {t.statusAlert}
                </div>
              </div>
            </div>
            {onIsolateDevice && (alertDev || alertVeh) && (
              <button
                type="button"
                onClick={() => onIsolateDevice((alertDev ?? alertVeh)!.id)}
                className="px-3 py-1.5 rounded-md text-xs font-semibold text-rose-700 dark:text-rose-200 bg-[#F43F5E]/10 hover:bg-[#F43F5E]/20 border border-[#F43F5E]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.isolateNode}
              </button>
            )}
          </div>
        )}

        {/* Sub-100ms Recovery Banner inside Fullscreen Map Mode */}
        {isMapFullscreen &&
          !alertDev &&
          resolutionFeedback &&
          (resolutionFeedback.kind === 'isolated' || resolutionFeedback.kind === 'restored') && (
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-xl z-[800] bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] border-s-2 border-s-[#10B981] text-slate-900 dark:text-slate-100 rounded-md px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2.5 text-xs"
            >
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2
                  className="w-4 h-4 text-[#10B981] shrink-0"
                  aria-hidden="true"
                />
                <span>{t.resolvedMessage}</span>
              </div>
              <span
                dir="ltr"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#10B981]/10 text-emerald-700 dark:text-[#10B981] font-mono text-[11px] font-semibold tabular-nums"
              >
                <Timer className="w-3 h-3" aria-hidden="true" />
                <span>&lt; 100 ms ({resolutionFeedback.elapsedMs} ms)</span>
              </span>
            </div>
          )}

        {/* Accessible Zoom In / Zoom Out / Reset View Controls */}
        <div className="absolute top-3 right-3 z-[800] flex items-center gap-1 bg-white/95 dark:bg-[#111622]/95 backdrop-blur-md border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-1 shadow-sm">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={mapZoom >= 18}
            aria-label={t.zoomIn}
            title={t.zoomIn}
            className="p-1.5 rounded text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#171F30] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={mapZoom <= 10}
            aria-label={t.zoomOut}
            title={t.zoomOut}
            className="p-1.5 rounded text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#171F30] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 select-none">
            z{mapZoom}
          </span>
          <button
            type="button"
            onClick={handleResetView}
            aria-label={t.resetView}
            title={t.resetView}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-[#0A0E17] hover:bg-slate-200 dark:hover:bg-[#171F30] border border-slate-200 dark:border-slate-400/[0.14] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.resetView}</span>
          </button>
        </div>

        {/* Fullscreen Docked Incident Summary Report */}
        {isMapFullscreen && incidentReport && onDismissIncidentReport && (
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="absolute bottom-3 left-3 right-3 sm:left-auto sm:w-[480px] max-h-[44vh] overflow-y-auto z-[800] shadow-lg rounded-md"
          >
            <IncidentReportCard
              report={incidentReport}
              lang={lang}
              compact
              onDismiss={onDismissIncidentReport}
            />
          </div>
        )}

        <div
          ref={mapContainerRef}
          style={{ width: '100%', height: '100%', minHeight: isMapFullscreen ? '340px' : '450px' }}
          className="merqab-leaflet-map w-full h-full"
          aria-label={t.title}
        />
      </div>

      {/* Sequential Route & Checkpoint Tracking Panel */}
      {!prototypeMode && (selectedCompany !== 'all' || focusedVehicle) && filteredVehiclesList.length > 0 && (
        <div
          className={`border-t border-slate-200 dark:border-[#1A212D] bg-slate-50 dark:bg-[#080B10] px-5 space-y-3 ${
            isMapFullscreen ? 'py-3 max-h-[240px] overflow-y-auto' : 'py-4'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                <span>
                  {lang === 'ar'
                    ? 'تسلسل مسار المركبات ونقاط التفتيش (1 → 2 → 3 → 4)'
                    : 'Connected Fleet Route Sequence (1 → 2 → 3 → 4)'}
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {lang === 'ar'
                  ? 'متابعة حية لتسلسل نقاط المسار، السرعة، حالة وحدة الاتصال (OBD/V2X)، والعزل الفوري.'
                  : 'Live checkpoint progress, road speed, V2X telematics status, and single-vehicle isolation.'}
              </p>
            </div>
            {selectedCompany !== 'all' && onSelectCompany && (
              <button
                type="button"
                onClick={() => {
                  onSelectCompany('all');
                  onSelectVehicle?.(null);
                }}
                className="text-xs font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-[#171F30] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {lang === 'ar' ? 'إغلاق مسار الأسطول' : 'Close Fleet Route'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {(focusedVehicle && selectedCompany === 'all' ? [focusedVehicle] : filteredVehiclesList).map(
              (veh) => {
                const isVehAlert = veh.status === 'alert';
                const isVehIsolated = veh.status === 'isolated';
                const isVehSelected = veh.id === focusedVehicle?.id;
                return (
                  <div
                    key={veh.id}
                    className={`rounded-md p-3.5 border transition-colors space-y-3 bg-white dark:bg-[#0D121A] ${
                      isVehAlert
                        ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-[#E11D48]'
                        : isVehIsolated
                        ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-amber-500'
                        : isVehSelected
                        ? 'border-[#0F4C5C] dark:border-[#2DD4BF]/50'
                        : 'border-slate-200 dark:border-[#1A212D] hover:border-slate-300 dark:hover:border-slate-400/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectVehicle?.(veh.id);
                          onSelectDevice(veh.id);
                        }}
                        className="flex items-center gap-3 min-w-0 text-start cursor-pointer"
                      >
                        <DeviceIllustration
                          category="Connected Vehicle"
                          status={veh.status}
                          size={34}
                          isDark={isDark}
                        />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {lang === 'ar' ? veh.nameAr : veh.nameEn}{' '}
                            <span dir="ltr" className="font-mono text-[11px] opacity-75">
                              ({veh.unitCode})
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            <span>{lang === 'ar' ? veh.companyNameAr : veh.companyNameEn}</span>
                            <span>·</span>
                            <span>{lang === 'ar' ? veh.roadNameAr : veh.roadNameEn}</span>
                            <span>·</span>
                            <span dir="ltr" className="font-mono tabular-nums font-semibold">
                              {veh.speedKmh} km/h
                            </span>
                            <span>·</span>
                            <span
                              className={`font-semibold ${
                                isVehAlert
                                  ? 'text-rose-700 dark:text-rose-400'
                                  : isVehIsolated
                                  ? 'text-rose-800 dark:text-rose-300'
                                  : 'text-emerald-700 dark:text-[#10B981]'
                              }`}
                            >
                              {isVehAlert
                                ? t.statusAlert
                                : isVehIsolated
                                ? t.statusIsolated
                                : t.statusNormal}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div
                        className="flex flex-wrap items-center gap-2 shrink-0"
                      >
                        {!isVehIsolated && onSimulateDeviceAttack && !isVehAlert && (
                          <button
                            type="button"
                            disabled={isSimulating}
                            onClick={() => onSimulateDeviceAttack(veh.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{fleetCopy.testAttack}</span>
                          </button>
                        )}

                        {!isVehIsolated && onIsolateDevice && (
                          <button
                            type="button"
                            onClick={() => onIsolateDevice(veh.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isVehAlert
                                ? 'text-rose-700 dark:text-rose-200 bg-[#F43F5E]/15 hover:bg-[#F43F5E]/25 border-[#F43F5E]/50'
                                : 'text-rose-800 dark:text-rose-300 bg-[#F43F5E]/10 hover:bg-[#F43F5E]/20 border-[#F43F5E]/30'
                            }`}
                          >
                            <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'ar'
                                ? 'عزل وحدة اتصال المركبة'
                                : 'Isolate Vehicle Telematics'}
                            </span>
                          </button>
                        )}

                        {(isVehIsolated || isVehAlert) && onRestoreDevice && (
                          <button
                            type="button"
                            onClick={() => onRestoreDevice(veh.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-[#10B981]/10 hover:bg-[#10B981]/20 border border-[#10B981]/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'ar' ? 'استعادة اتصال المركبة' : 'Restore Vehicle Link'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Numbered 1 -> 2 -> 3 -> 4 Checkpoints Stepper */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {veh.checkpoints.map((cp) => {
                        const isPassed = cp.step < veh.currentStep;
                        const isCurrent = cp.step === veh.currentStep;
                        return (
                          <div
                            key={cp.step}
                            className={`px-2.5 py-2 rounded-md border text-[11px] flex items-center gap-2 ${
                              isCurrent
                                ? isVehAlert
                                  ? 'bg-[#F43F5E]/15 text-rose-700 dark:text-rose-200 border-[#F43F5E]/50 font-semibold'
                                  : isVehIsolated
                                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-200 border-rose-500/40 font-semibold'
                                  : 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40 font-semibold'
                                : isPassed
                                ? 'bg-[#10B981]/10 border-[#10B981]/30 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-50 dark:bg-[#0A0E17] border-slate-200 dark:border-slate-400/[0.14] text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/10 font-mono flex items-center justify-center font-bold shrink-0">
                              {cp.step}
                            </span>
                            <span className="truncate">
                              {lang === 'ar' ? cp.labelAr : cp.labelEn}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* Zone Edge Devices Panel */}
      {!prototypeMode && selectedEnterprise !== 'all' && zoneDevices.length > 0 && (
        <div
          className={`border-t border-slate-200 dark:border-[#1A212D] bg-slate-50 dark:bg-[#080B10] px-5 space-y-3 ${
            isMapFullscreen ? 'py-3 max-h-[210px] overflow-y-auto' : 'py-4'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.zoneDevicesTitle}:{' '}
                <span className="underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600">
                  {fleetCopy.enterprises[selectedEnterprise]}
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t.zoneDevicesSub}
              </p>
            </div>
            {onSelectEnterprise && (
              <button
                type="button"
                onClick={() => onSelectEnterprise('all')}
                className="text-xs font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] hover:bg-slate-100 dark:hover:bg-[#171F30] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.showAllZones}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {zoneDevices.map((dev) => {
              const isDevAlert = dev.status === 'alert';
              const isDevIsolated = dev.status === 'isolated';
              const isDevSelected = dev.id === selectedDeviceId;

              return (
                <div
                  key={dev.id}
                  className={`rounded-md p-3 border transition-colors flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0D121A] ${
                    isDevAlert
                      ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-[#E11D48]'
                      : isDevIsolated
                      ? 'border-slate-200 dark:border-[#1A212D] border-s-2 border-s-amber-500'
                      : isDevSelected
                      ? 'border-[#0F4C5C] dark:border-[#2DD4BF]/50'
                      : 'border-slate-200 dark:border-[#1A212D] hover:border-slate-300 dark:hover:border-slate-400/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDevice(dev.id)}
                    className="flex items-center gap-3 min-w-0 text-start cursor-pointer"
                  >
                    <DeviceIllustration
                      category={dev.category}
                      status={dev.status}
                      size={32}
                      isDark={isDark}
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {lang === 'ar' ? dev.nameAr : dev.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        <span dir="ltr" className="font-mono tabular-nums">
                          {dev.ipAddress}
                        </span>
                        <span>·</span>
                        <span
                          className={`font-semibold ${
                            isDevAlert
                              ? 'text-rose-700 dark:text-rose-400'
                              : isDevIsolated
                              ? 'text-rose-800 dark:text-rose-300'
                              : 'text-emerald-700 dark:text-[#10B981]'
                          }`}
                        >
                          {isDevAlert
                            ? t.statusAlert
                            : isDevIsolated
                            ? t.statusIsolated
                            : t.statusNormal}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Direct Per-Device Isolation & Threat Actions */}
                  <div
                    className="flex flex-wrap items-center gap-2 shrink-0"
                  >
                    {!isDevIsolated && onSimulateDeviceAttack && !isDevAlert && (
                      <button
                        type="button"
                        disabled={isSimulating}
                        onClick={() => onSimulateDeviceAttack(dev.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{fleetCopy.testAttack}</span>
                      </button>
                    )}

                    {!isDevIsolated && onIsolateDevice && (
                      <button
                        type="button"
                        onClick={() => onIsolateDevice(dev.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isDevAlert
                            ? 'text-rose-700 dark:text-rose-200 bg-[#F43F5E]/15 hover:bg-[#F43F5E]/25 border-[#F43F5E]/50'
                            : 'text-rose-800 dark:text-rose-300 bg-[#F43F5E]/10 hover:bg-[#F43F5E]/20 border-[#F43F5E]/30'
                        }`}
                      >
                        <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.isolateThisDevice}</span>
                      </button>
                    )}

                    {(isDevIsolated || isDevAlert) && onRestoreDevice && (
                      <button
                        type="button"
                        onClick={() => onRestoreDevice(dev.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-[#10B981]/10 hover:bg-[#10B981]/20 border border-[#10B981]/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.restoreNode}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Riyadh Metro 6-Line Toggle & Legend */}
      {(!prototypeMode || showMetroNetwork) && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-[#1A212D] bg-slate-50 dark:bg-[#080B10] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMetroNetwork((v) => !v)}
              aria-pressed={showMetroNetwork}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showMetroNetwork
                  ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40'
                  : 'bg-white dark:bg-[#0D121A] text-slate-700 dark:text-[#E6EDF3] border-slate-200 dark:border-[#1A212D] hover:bg-slate-100 dark:hover:bg-[#131B26]'
              }`}
            >
              <span>
                {lang === 'ar'
                  ? `مسارات قطار الرياض (${METRO_STATION_STOPS.length} محطة)`
                  : `Riyadh Metro Routes (${METRO_STATION_STOPS.length} stations)`}
              </span>
            </button>

            {showMetroNetwork && activeMetroLine !== 'all' && (
              <button
                type="button"
                onClick={() => handleToggleMetroLine('all')}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white dark:bg-[#0D121A] border border-slate-200 dark:border-[#1A212D] text-slate-800 dark:text-[#E6EDF3] hover:bg-slate-100 dark:hover:bg-[#131B26] cursor-pointer whitespace-nowrap shrink-0"
              >
                {lang === 'ar' ? 'كل المسارات' : 'All Lines'}
              </button>
            )}
          </div>

          {showMetroNetwork && (
            <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-[#7D8590]">
              {metroLegendItems.map((line) => {
                const isLineActive = activeMetroLine === line.key;
                return (
                  <button
                    key={line.key}
                    type="button"
                    onClick={() => handleToggleMetroLine(line.key)}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isLineActive
                        ? 'bg-[#0F4C5C] text-white border-[#0F4C5C] dark:bg-[#0F4C5C]/60 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/40 font-semibold'
                        : 'bg-white dark:bg-[#0D121A] border-slate-200 dark:border-[#1A212D] hover:border-slate-300 dark:hover:border-slate-400/30'
                    }`}
                  >
                    <span
                      className="w-3 h-1 rounded-full inline-block"
                      style={{ backgroundColor: line.color }}
                      aria-hidden="true"
                    />
                    <span>{lang === 'ar' ? line.ar : line.en}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Selected Site & City-Wide Continuity Strip */}
      {selectedDev && (
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-[#1A212D] bg-white dark:bg-[#0D121A] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-900 dark:text-[#E6EDF3] font-medium">
            <span>{lang === 'ar' ? selectedDev.nameAr : selectedDev.name}</span>
            <span className="text-slate-400 dark:text-[#7D8590]">·</span>
            <span dir="ltr" className="font-mono text-slate-600 dark:text-[#7D8590] tabular-nums">
              {selectedDev.ipAddress} · {selectedDev.packetRatePps} pps
            </span>
          </div>
          <div className="flex items-center gap-3">
            {prototypeMode && (
              <span dir="ltr" className="font-mono text-[11px] text-slate-600 dark:text-[#7D8590] tabular-nums">
                {operationalSafeCount}/{totalFacilitiesCount}{' '}
                {lang === 'ar' ? 'يعمل بأمان' : 'Operational'}
              </span>
            )}
            <span
              className={`font-semibold whitespace-nowrap ${
                selectedDev.status === 'alert'
                  ? 'text-rose-700 dark:text-[#E11D48]'
                  : selectedDev.status === 'isolated'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-emerald-700 dark:text-[#10B981]'
              }`}
            >
              {selectedDev.status === 'alert'
                ? t.statusAlert
                : selectedDev.status === 'isolated'
                ? t.statusIsolated
                : selectedDev.category === 'Edge Gateway'
                ? t.statusHub
                : t.statusNormal}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
