import {
  AuditLogEntry,
  BenchmarkDataset,
  ConnectedVehicle,
  EdgeAdapterConfig,
  EdgeHardwareProfile,
  EdgeIdsService,
  EnterpriseId,
  FeatureAttribution,
  IoTDevice,
  LiveEdgeDeviceRecord,
  ScenarioMode,
  SelectedFeatureSpec,
  TelemetryPoint,
  XaiExplanation,
} from '../types/ids';
import {
  advanceVehiclesTick,
  createInitialVehicles,
  vehicleToIoTDevice,
} from './fleetVehicles';

const ZONE_LABELS: Record<EnterpriseId, { en: string; ar: string }> = {
  kafd: { en: 'KAFD / Financial District', ar: 'المالية / كافد (KAFD)' },
  'abu-bakr': { en: 'Abu Bakr Al Siddiq Rd', ar: 'طريق أبو بكر الصديق' },
  metro: { en: 'Riyadh Metro', ar: 'قطار الرياض' },
  sabic: { en: 'SABIC · Qurtubah', ar: 'سابك · قرطبة' },
  'aramco-energy': { en: 'Saudi Aramco · Al Takhassousi', ar: 'أرامكو السعودية · التخصصي' },
  healthcare: { en: 'Dr. Sulaiman Al Habib · Al Olaya', ar: 'مستشفى د. سليمان الحبيب · العليا' },
  'riyadh-gates': { en: 'Riyadh Landmarks & Gates', ar: 'المعالم والبوابات والقطاعات' },
};

export const ASAE_L1_SELECTED_FEATURES: SelectedFeatureSpec[] = [
  {
    id: 'f01',
    code: 'flow_iat_std',
    label: 'Irregular Packet Timing',
    labelAr: 'عدم انتظام توقيت الحزم',
    plainDescription: 'Sudden jitter between consecutive network packets instead of steady intervals',
    plainDescriptionAr: 'تفاوت غير معتاد في الفواصل الزمنية بين حزم البيانات المرسلة',
    unit: 'ms',
    l1RegularizationWeight: 0.94,
    normalBaseline: 12.4,
    category: 'Flow Timing',
  },
  {
    id: 'f02',
    code: 'payload_entropy',
    label: 'Data Payload Randomness',
    labelAr: 'عشوائية محتوى البيانات',
    plainDescription: 'High byte randomness suggesting hidden commands or unauthorized encryption',
    plainDescriptionAr: 'ارتفاع عشوائية البيانات مما يشير إلى أوامر مشفرة أو حمولات غير طبيعية',
    unit: 'bits/B',
    l1RegularizationWeight: 0.91,
    normalBaseline: 3.82,
    category: 'Payload Entropy',
  },
  {
    id: 'f03',
    code: 'syn_ack_ratio',
    label: 'Unfinished Connection Requests',
    labelAr: 'طلبات اتصال غير مكتملة',
    plainDescription: 'Repeated connection attempts left half-open without normal acknowledgment',
    plainDescriptionAr: 'محاولات اتصال متكررة تُترك معلّقة دون استجابة طبيعية',
    unit: 'ratio',
    l1RegularizationWeight: 0.88,
    normalBaseline: 1.04,
    category: 'Protocol Flags',
  },
  {
    id: 'f04',
    code: 'dst_port_dispersion',
    label: 'Port Scanning Spread',
    labelAr: 'فحص منافذ متعددة بسرعة',
    plainDescription: 'Device suddenly contacting dozens of different network ports in seconds',
    plainDescriptionAr: 'محاولة الجهاز فحص أو مخاطبة عدد كبير من المنافذ المختلفة خلال ثوانٍ',
    unit: 'ports',
    l1RegularizationWeight: 0.85,
    normalBaseline: 2.0,
    category: 'Protocol Flags',
  },
  {
    id: 'f05',
    code: 'fwd_pkt_len_std',
    label: 'Outbound Packet Size Spikes',
    labelAr: 'تباين حجم الرسائل الصادرة',
    plainDescription: 'Unusual swings in the size of messages sent out by the device',
    plainDescriptionAr: 'تغيرات حادة ومفاجئة في أحجام الرسائل الخارجة من الجهاز',
    unit: 'bytes',
    l1RegularizationWeight: 0.82,
    normalBaseline: 48.0,
    category: 'Packet Dynamics',
  },
  {
    id: 'f06',
    code: 'bwd_pkt_rate',
    label: 'Inbound Reply Speed',
    labelAr: 'سرعة الردود الواردة',
    plainDescription: 'Unusual ratio of incoming replies compared to normal device chatter',
    plainDescriptionAr: 'تسارع أو تباطؤ غير مألوف في الردود الواردة إلى الجهاز',
    unit: 'pps',
    l1RegularizationWeight: 0.79,
    normalBaseline: 18.5,
    category: 'Packet Dynamics',
  },
  {
    id: 'f07',
    code: 'rst_flag_burst',
    label: 'Abrupt Connection Resets',
    labelAr: 'انقطاعات اتصال مفاجئة',
    plainDescription: 'Rapid connection rejections caused by repeated malformed probes',
    plainDescriptionAr: 'تكرار قطع الاتصال الفوري نتيجة محاولات فحص أو أوامر مرفوضة',
    unit: 'cnt/s',
    l1RegularizationWeight: 0.76,
    normalBaseline: 0.3,
    category: 'Protocol Flags',
  },
  {
    id: 'f08',
    code: 'subflow_fwd_bytes',
    label: 'Outbound Data Volume Burst',
    labelAr: 'تضخم مفاجئ في البيانات المرسلة',
    plainDescription: 'Large surge of outgoing bytes before a session closes, suggesting a data leak',
    plainDescriptionAr: 'ضخ كمية بيانات كبيرة للخارج قبل إغلاق الجلسة مما قد يدل على تسريب',
    unit: 'KB',
    l1RegularizationWeight: 0.73,
    normalBaseline: 14.2,
    category: 'Packet Dynamics',
  },
  {
    id: 'f09',
    code: 'flow_duration_ms',
    label: 'Session Lifespan Anomaly',
    labelAr: 'طول مدة الجلسة الشبكية',
    plainDescription: 'Connections staying open far longer or shorter than normal routine',
    plainDescriptionAr: 'بقاء الجلسة مفتوحة لفترة أطول أو أقصر بكثير من النمط المعتاد',
    unit: 'ms',
    l1RegularizationWeight: 0.71,
    normalBaseline: 420.0,
    category: 'Flow Timing',
  },
  {
    id: 'f10',
    code: 'psh_flag_density',
    label: 'Immediate Push Directives',
    labelAr: 'أوامر تمرير فورية متكررة',
    plainDescription: 'Frequent flags forcing immediate packet processing',
    plainDescriptionAr: 'توجيهات متكررة لإجبار الطرف الآخر على معالجة البيانات فوراً',
    unit: '%',
    l1RegularizationWeight: 0.68,
    normalBaseline: 14.0,
    category: 'Protocol Flags',
  },
  {
    id: 'f11',
    code: 'init_win_bytes_fwd',
    label: 'Initial Buffer Window Size',
    labelAr: 'حجم ذاكرة الاستقبال المبدئية',
    plainDescription: 'Advertised receive buffer size at handshake start',
    plainDescriptionAr: 'حجم ذاكرة الاستقبال المعلنة عند بدء الاتصال',
    unit: 'bytes',
    l1RegularizationWeight: 0.65,
    normalBaseline: 8192,
    category: 'Protocol Flags',
  },
  {
    id: 'f12',
    code: 'header_to_payload_ratio',
    label: 'Control Header Overhead',
    labelAr: 'ارتفاع أوامر التحكم مقارنة بالقراءات',
    plainDescription: 'Excessive control metadata compared to actual sensor readings',
    plainDescriptionAr: 'ارتفاع أوامر التحكم مقارنة بحجم القراءات الفعلية للجهاز',
    unit: 'ratio',
    l1RegularizationWeight: 0.62,
    normalBaseline: 0.24,
    category: 'Packet Dynamics',
  },
  {
    id: 'f13',
    code: 'dns_query_entropy',
    label: 'Unusual Domain Lookups',
    labelAr: 'استعلامات عناوين غير معتادة',
    plainDescription: 'Random-looking domain queries often used for covert tunneling',
    plainDescriptionAr: 'استعلامات عن نطاقات بأسماء عشوائية تُستخدم أحياناً لتمرير بيانات خفية',
    unit: 'bits',
    l1RegularizationWeight: 0.59,
    normalBaseline: 2.15,
    category: 'Payload Entropy',
  },
  {
    id: 'f14',
    code: 'idle_time_mean',
    label: 'Quiet Gap Between Bursts',
    labelAr: 'فترة الهدوء بين الإرسالات',
    plainDescription: 'Expected pause between scheduled sensor reports',
    plainDescriptionAr: 'الفاصل الهادئ المتوقع بين تقارير الحساسات المجدولة',
    unit: 'ms',
    l1RegularizationWeight: 0.56,
    normalBaseline: 980.0,
    category: 'Flow Timing',
  },
  {
    id: 'f15',
    code: 'fwd_seg_size_min',
    label: 'Smallest Packet Segment',
    labelAr: 'أصغر مقطع بيانات صادر',
    plainDescription: 'Minimum payload chunk size transmitted',
    plainDescriptionAr: 'أصغر حجم لحزمة البيانات الصادرة في الجلسة',
    unit: 'bytes',
    l1RegularizationWeight: 0.54,
    normalBaseline: 64,
    category: 'Packet Dynamics',
  },
  {
    id: 'f16',
    code: 'urg_ack_skew',
    label: 'Malformed Protocol Flags',
    labelAr: 'علامات تحكم غير مطابقة للنظام',
    plainDescription: 'Rare flag combinations outside standard IoT protocol rules',
    plainDescriptionAr: 'تركيبات غير مألوفة لعلامات الشبكة خارج القواعد المعتادة للجهاز',
    unit: 'score',
    l1RegularizationWeight: 0.51,
    normalBaseline: 0.02,
    category: 'Protocol Flags',
  },
  {
    id: 'f17',
    code: 'udp_length_kurtosis',
    label: 'Datagram Length Outliers',
    labelAr: 'أطوال حزم بيانات شاذة',
    plainDescription: 'Extreme outliers in connectionless datagram sizes',
    plainDescriptionAr: 'قيم متطرفة غير معتادة في أطوال حزم البيانات السريعة',
    unit: 'idx',
    l1RegularizationWeight: 0.49,
    normalBaseline: 1.45,
    category: 'Payload Entropy',
  },
  {
    id: 'f18',
    code: 'down_up_ratio',
    label: 'Upload vs. Download Balance',
    labelAr: 'توازن الإرسال والاستقبال',
    plainDescription: 'Sudden shift from receiving commands to uploading bulk data',
    plainDescriptionAr: 'اختلال التوازن الطبيعي بين استقبال الأوامر وإرسال القراءات',
    unit: 'ratio',
    l1RegularizationWeight: 0.46,
    normalBaseline: 0.85,
    category: 'Packet Dynamics',
  },
  {
    id: 'f19',
    code: 'ttl_variance',
    label: 'Network Hop Fluctuations',
    labelAr: 'تذبذب مسار الاتصال بالشبكة',
    plainDescription: 'Changing packet hop counts indicating spoofed source addresses',
    plainDescriptionAr: 'تذبذب مسار الحزم الشبكية مما قد يدل على انتحال عنوان المرسل',
    unit: 'hops',
    l1RegularizationWeight: 0.44,
    normalBaseline: 0.1,
    category: 'Protocol Flags',
  },
  {
    id: 'f20',
    code: 'mqtt_keepalive_drift',
    label: 'Device Heartbeat Drift',
    labelAr: 'انحراف نبضة الاتصال الدورية',
    plainDescription: 'Deviation from expected IoT controller heartbeat cadence',
    plainDescriptionAr: 'تأخر أو تسارع غير طبيعي في إشارة البقاء الدورية للجهاز',
    unit: 'ms',
    l1RegularizationWeight: 0.41,
    normalBaseline: 4.5,
    category: 'Flow Timing',
  },
];

interface DeviceAttackProfile {
  signature: string;
  signatureAr: string;
  plainSummary: string;
  plainSummaryAr: string;
  featureMultipliers: Record<string, number>;
}

const DEVICE_ATTACK_PROFILES: Record<string, DeviceAttackProfile> = {
  'dev-abubakr-cam': {
    signature: 'Sudden Video Traffic Spike & Unusual Port Scanning',
    signatureAr: 'ارتفاع مفاجئ في بث كاميرا طريق أبو بكر ومحاولة فحص منافذ الشبكة',
    plainSummary:
      'The Abu Bakr Rd Traffic Camera suddenly started scanning internal network ports and sending heavy, encrypted video traffic spikes—far outside its normal routine.',
    plainSummaryAr:
      'بدأت كاميرا طريق أبو بكر الصديق فجأة بإرسال بث كثيف غير معتاد وفحص عدة منافذ داخلية في الشبكة، مما يشير لاحتمال محاولة اختراق أو تحكم خارجي.',
    featureMultipliers: {
      f04: 18.5,
      f02: 2.04,
      f05: 3.4,
      f03: 6.2,
      f07: 11.8,
      f13: 2.9,
      f01: 4.3,
    },
  },
  'dev-abubakr-sensor': {
    signature: 'Unusual Road Sensor Timing & Strange Messages',
    signatureAr: 'توقيت مضطرب وقراءات غير مألوفة من حساس طريق أبو بكر الصديق',
    plainSummary:
      'The Smart Road Flow Sensor on Abu Bakr Rd started sending messages at erratic intervals with unusual connection commands and sudden outbound data bursts.',
    plainSummaryAr:
      'أرسل حساس المرور في طريق أبو بكر الصديق قراءات بتوقيت غير منتظم وكميات بيانات غير مألوفة تختلف عن عمله الطبيعي.',
    featureMultipliers: {
      f01: 5.4,
      f16: 11.6,
      f05: 4.1,
      f13: 3.8,
      f08: 6.0,
      f02: 1.98,
      f18: 0.23,
    },
  },
  'dev-abubakr-meter': {
    signature: 'Suspicious Route Changes & Control Message Surge',
    signatureAr: 'تلاعب بقراءات وحدة الإشارات وتغيّر غير معتاد في مسار الاتصال',
    plainSummary:
      'Repeated control messages and shifting network routes appeared on the Abu Bakr Rd signal unit, suggesting someone tried to alter its readings.',
    plainSummaryAr:
      'ظهرت أوامر تحكم متكررة وتغيّر في مسار الاتصال بوحدة الإشارات على طريق أبو بكر الصديق، مما يدل على محاولة تلاعب بالبيانات.',
    featureMultipliers: {
      f19: 14.5,
      f12: 4.2,
      f17: 5.1,
      f06: 3.4,
      f01: 3.7,
      f20: 9.9,
      f02: 1.88,
    },
  },
  'dev-metro-gate': {
    signature: 'Repeated Failed Entry Requests on Metro Gate',
    signatureAr: 'محاولات متكررة لفتح بوابة عبور الركاب في قطار الرياض',
    plainSummary:
      'Dozens of unfinished connection attempts and sudden disconnects flooded the Riyadh Metro Olaya passenger gate within seconds.',
    plainSummaryAr:
      'تعرّضت بوابة عبور الركاب في قطار الرياض لعشرات محاولات الاتصال المتكررة التي تُغلق فجأة في ثوانٍ، وهو سلوك يدل على محاولة تجاوز البوابة.',
    featureMultipliers: {
      f03: 7.5,
      f07: 16.4,
      f01: 5.0,
      f14: 0.09,
      f16: 10.9,
      f19: 5.9,
      f10: 3.6,
    },
  },
  'dev-metro-sensor': {
    signature: 'Metro Track Sensor Missed Routine & Strange Commands',
    signatureAr: 'تغيّر مفاجئ في نبضة مستشعر مسار قطار الرياض وأوامر غير مألوفة',
    plainSummary:
      'The Riyadh Metro Track Sensor stopped following its steady heartbeat schedule and began receiving unusual encrypted commands.',
    plainSummaryAr:
      'توقّف مستشعر المسار في قطار الرياض عن إشارته المنتظمة وبدأ باستقبال أوامر مشفّرة بتوقيت غريب ومريب.',
    featureMultipliers: {
      f20: 16.2,
      f01: 5.1,
      f02: 2.08,
      f10: 4.0,
      f16: 9.8,
      f06: 3.2,
      f12: 3.5,
    },
  },
  'dev-metro-cam': {
    signature: 'Metro Platform Camera Traffic Spike & Port Sweep',
    signatureAr: 'حركة بيانات مرتفعة ومحاولة فحص منافذ من كاميرا محطة قطار الرياض',
    plainSummary:
      'The Metro Platform Camera suddenly contacted dozens of unexpected network ports while pushing heavy bursts of outbound data.',
    plainSummaryAr:
      'بدأت كاميرا رصيف محطة قطار الرياض بالتواصل مع عدة منافذ غير معتادة وإرسال دفعات بيانات كبيرة خارج نمطها الطبيعي.',
    featureMultipliers: {
      f04: 17.8,
      f08: 7.1,
      f02: 2.01,
      f03: 5.8,
      f05: 3.6,
      f01: 4.1,
      f07: 10.2,
    },
  },
  'dev-metro-kafd-code': {
    signature: 'Rapid Unfinished Entry Requests at CODE · Financial Towers (KAFD) Station',
    signatureAr: 'محاولات دخول متكررة وتدفّق غير معتاد في كود · أبراج المالية / محطة المركز المالي',
    plainSummary:
      'The CODE · Financial Towers (KAFD) Metro Station received sudden bursts of unfinished connection attempts and irregular timing outside normal passenger flow.',
    plainSummaryAr:
      'تلقّت محطة كود · أبراج المالية / المركز المالي دفعة متسارعة من محاولات الاتصال غير المكتملة وتوقيتاً مضطرباً لا يطابق حركة الركاب المعتادة.',
    featureMultipliers: {
      f03: 7.4,
      f01: 5.3,
      f07: 14.2,
      f16: 11.1,
      f04: 15.6,
      f20: 9.8,
      f02: 1.94,
    },
  },
  'dev-metro-salman': {
    signature: 'Unusual Control Commands & Data Surge at King Salman Oasis Station',
    signatureAr: 'أوامر تحكم غريبة وارتفاع غير مألوف في محطة واحة الملك سلمان',
    plainSummary:
      'The King Salman Oasis Metro Station broke from its steady reporting rhythm and began exchanging unexpected encrypted bursts along the King Abdullah Rd corridor.',
    plainSummaryAr:
      'خرجت أجهزة محطة واحة الملك سلمان عن إيقاعها المنتظم وبدأت بتبادل بيانات مشفّرة غير معتادة على امتداد محور طريق الملك عبدالله.',
    featureMultipliers: {
      f20: 15.8,
      f02: 2.05,
      f08: 6.4,
      f01: 4.9,
      f12: 3.9,
      f19: 11.2,
      f16: 8.9,
    },
  },
  'dev-kafd-gate': {
    signature: 'Rapid Unauthorized Access Probes on KAFD Tower Gate',
    signatureAr: 'محاولات متسارعة لتجاوز البوابة الإلكترونية في المالية (كافد)',
    plainSummary:
      'The KAFD Financial Tower Electronic Gate received rapid, unusual connection attempts and irregular timing signals outside normal card check-ins.',
    plainSummaryAr:
      'تلقّت البوابة الإلكترونية في حي المال والأعمال (كافد) محاولات اتصال متسارعة وإشارات غير مطابقة لإجراءات الدخول المعتادة.',
    featureMultipliers: {
      f01: 5.8,
      f16: 13.6,
      f07: 14.9,
      f03: 5.6,
      f12: 3.9,
      f17: 4.6,
      f20: 11.4,
    },
  },
  'dev-kafd-hvac': {
    signature: 'Unusual Remote Control Burst on KAFD Cooling Unit',
    signatureAr: 'أوامر تحكم غير مألوفة لوحدة التكييف المركزي في المالية (كافد)',
    plainSummary:
      'The KAFD District Cooling unit broke from its steady operating cycle and received sudden, encrypted remote commands.',
    plainSummaryAr:
      'خرجت وحدة التكييف المركزي في حي المالية (كافد) عن دورة عملها المعتادة مع وصول أوامر تحكم عن بُعد مشفّرة وغير طبيعية.',
    featureMultipliers: {
      f20: 16.4,
      f02: 2.02,
      f01: 4.4,
      f10: 3.8,
      f06: 2.9,
      f12: 3.1,
      f16: 8.5,
      f18: 0.22,
    },
  },
  'dev-kafd-meter': {
    signature: 'Suspicious Power Meter Route Shift & Control Spike',
    signatureAr: 'تغيّر مريب في مسار اتصال عداد الطاقة بحي المالية (كافد)',
    plainSummary:
      'Traffic from the KAFD Smart Power Meter started hopping across unusual network routes with far more control messages than real readings.',
    plainSummaryAr:
      'أظهر عداد الطاقة الذكي في المالية (كافد) تغيّراً مفاجئاً في مسار الشبكة وارتفاعاً غير طبيعي في أوامر التحكم مقارنة بالقراءات.',
    featureMultipliers: {
      f19: 15.1,
      f12: 4.4,
      f17: 5.4,
      f06: 3.6,
      f01: 3.8,
      f20: 10.2,
      f02: 1.91,
    },
  },
  'dev-gate-diplomatic': {
    signature: 'Repeated Rapid Entry Attempts on Facility Electronic Gate',
    signatureAr: 'محاولات فتح متكررة وسريعة على البوابة الإلكترونية بالرياض',
    plainSummary:
      'Dozens of incomplete connection attempts and sudden resets hit the Riyadh Facility Electronic Gate in a burst—typical of an unauthorized access scan.',
    plainSummaryAr:
      'تعرّضت البوابة الإلكترونية للمنشآت بالرياض لعشرات محاولات الاتصال المتلاحقة غير المكتملة في محاولة لتخمين أو فتح البوابة.',
    featureMultipliers: {
      f03: 7.2,
      f07: 16.0,
      f01: 5.1,
      f14: 0.08,
      f10: 3.4,
      f06: 3.2,
      f16: 10.5,
      f19: 6.0,
    },
  },
  'dev-facility-storage': {
    signature: 'Large Unexplained Outbound Data Surge from Storage Unit',
    signatureAr: 'تدفّق بيانات ضخم ومفاجئ للخارج من وحدة التخزين بالرياض',
    plainSummary:
      'The Riyadh Storage Unit suddenly started uploading a huge amount of encrypted data while looking up unfamiliar external addresses.',
    plainSummaryAr:
      'بدأت وحدة التخزين الطرفية بالرياض برفع كمية ضخمة من البيانات المشفّرة للخارج مع البحث عن عناوين غريبة غير معتادة.',
    featureMultipliers: {
      f08: 9.4,
      f02: 2.12,
      f13: 3.9,
      f05: 3.6,
      f09: 4.5,
      f01: 2.8,
      f18: 0.16,
      f10: 2.7,
    },
  },
  'dev-gw-riyadh': {
    signature: 'Suspicious Cross-Site Scanning on Central Riyadh Hub',
    signatureAr: 'محاولة تسلل وفحص بين المواقع عبر المركز الرئيسي بالرياض',
    plainSummary:
      'The Central Riyadh Hub detected rapid scanning across multiple network ports and heavy outbound bursts trying to reach other city zones.',
    plainSummaryAr:
      'رصد المركز الرئيسي بالرياض فحصاً سريعاً لعدة منافذ وتدفّق بيانات غير معتاد في محاولة للانتقال إلى مواقع أخرى في الشبكة.',
    featureMultipliers: {
      f04: 22.0,
      f03: 6.8,
      f08: 6.9,
      f13: 3.4,
      f01: 4.6,
      f07: 12.5,
      f02: 1.96,
    },
  },
  'dev-sabic-gw': {
    signature: 'Unusual Remote Access & Outbound Burst at SABIC HQ Gateway',
    signatureAr: 'محاولات دخول غريبة وتدفّق بيانات مفاجئ ببوابة سابك (SABIC)',
    plainSummary:
      'The SABIC HQ industrial telemetry gateway began scanning internal ports and sending heavy outbound bursts outside its normal steady schedule.',
    plainSummaryAr:
      'رُصد في بوابة التحكم بمقر سابك (قرطبة) فحص متكرر للمنافذ الداخلية وتدفّق بيانات خارجي غير معتاد بعيداً عن جدول التشغيل اليومي.',
    featureMultipliers: {
      f04: 19.2,
      f08: 7.4,
      f02: 2.02,
      f03: 6.1,
      f01: 4.7,
      f07: 12.1,
      f13: 3.3,
    },
  },
  'dev-sabic-sensor': {
    signature: 'Irregular Telemetry Timing on SABIC Safety Pressure Sensor',
    signatureAr: 'اضطراب توقيت القراءات وأوامر غير مألوفة بمستشعر السلامة في سابك',
    plainSummary:
      'The SABIC Qurtubah facility safety sensor stopped reporting at its fixed rhythm and began receiving unexpected encrypted control directives.',
    plainSummaryAr:
      'تغيّر إيقاع الإرسال المنتظم لمستشعر الضغط والسلامة في مجمع سابك بقرطبة مع ورود أوامر مشفّرة غير معتادة.',
    featureMultipliers: {
      f20: 15.6,
      f01: 5.2,
      f16: 11.4,
      f02: 1.97,
      f12: 3.8,
      f06: 3.4,
      f19: 10.6,
    },
  },
  'dev-aramco-ops': {
    signature: 'Suspicious Control Surge on Saudi Aramco Riyadh Energy Node',
    signatureAr: 'ارتفاع مفاجئ في أوامر التحكم وتغيّر المسار بوحدة أرامكو السعودية',
    plainSummary:
      'The Saudi Aramco Riyadh energy monitoring unit received rapid remote control commands and unusual route changes outside standard operations.',
    plainSummaryAr:
      'تلقّت وحدة مراقبة التشغيل والطاقة التابعة لأرامكو السعودية بالرياض أوامر تحكم متسارعة وتغيّراً غير مألوف في مسار الاتصال.',
    featureMultipliers: {
      f19: 15.4,
      f12: 4.5,
      f02: 2.05,
      f01: 4.8,
      f20: 12.8,
      f16: 10.2,
      f08: 6.2,
    },
  },
  'dev-aramco-gate': {
    signature: 'Repeated Unauthorized Entry Probes at Aramco Al Mutamarat Gate',
    signatureAr: 'محاولات متكررة لتجاوز البوابة الذكية في مرافق أرامكو بالمؤتمرات',
    plainSummary:
      'Dozens of unfinished access handshakes and sudden resets hit the Aramco Riyadh smart gate within seconds.',
    plainSummaryAr:
      'تعرّضت البوابة الذكية لمرافق أرامكو السعودية في حي المؤتمرات لعشرات محاولات الدخول السريعة غير المكتملة خلال ثوانٍ معدودة.',
    featureMultipliers: {
      f03: 7.4,
      f07: 15.8,
      f01: 5.1,
      f14: 0.09,
      f16: 11.0,
      f10: 3.5,
      f19: 6.4,
    },
  },
  'dev-habib-icu': {
    signature: 'Unusual Remote Commands on Dr. Sulaiman Al Habib Ward Monitor',
    signatureAr: 'أوامر تحكم غير مألوفة في مراقب العناية بمستشفى د. سليمان الحبيب',
    plainSummary:
      'The Dr. Sulaiman Al Habib Olaya smart ward monitor detected unexpected encrypted traffic and irregular intervals that differ from safe hospital routine.',
    plainSummaryAr:
      'رُصدت حركة مشفّرة وتوقيت غير معتاد في جهاز مراقبة بيئة العناية والأجنحة بمستشفى د. سليمان الحبيب بالعليا يختلف عن التشغيل الطبي الآمن.',
    featureMultipliers: {
      f20: 16.0,
      f02: 2.04,
      f01: 4.7,
      f10: 3.9,
      f16: 9.6,
      f12: 3.4,
      f18: 0.24,
    },
  },
  'dev-habib-power': {
    signature: 'Abnormal Control Overhead on Hospital Backup Power Meter',
    signatureAr: 'تغيّر مريب في مسار وقراءات محطة الطاقة الاحتياطية بمستشفى الحبيب',
    plainSummary:
      'The Dr. Sulaiman Al Habib Hospital backup power meter showed sudden route hopping and elevated control traffic compared to normal readings.',
    plainSummaryAr:
      'أظهر عداد الطاقة الاحتياطية في مستشفى د. سليمان الحبيب بالعليا تذبذباً في مسار الشبكة وزيادة في أوامر التحكم مقارنة بالقراءات المعتادة.',
    featureMultipliers: {
      f19: 14.8,
      f12: 4.3,
      f17: 5.2,
      f06: 3.5,
      f01: 3.9,
      f20: 10.4,
      f02: 1.9,
    },
  },
  'dev-stc-core': {
    signature: 'High-Volume Outbound Spike on STC Al Mursalat Edge Server',
    signatureAr: 'تدفّق بيانات ضخم واستعلامات غريبة بخادم STC في المرسلات',
    plainSummary:
      'The STC Al Mursalat telecom edge server suddenly pushed large encrypted data bursts while querying unfamiliar external addresses.',
    plainSummaryAr:
      'بدأ خادم الحافة في مجمع اتصالات STC بالمرسلات برفع بيانات مشفّرة كبيرة مع استعلامات متكررة لعناوين خارجية غير مألوفة.',
    featureMultipliers: {
      f08: 9.1,
      f02: 2.1,
      f13: 3.8,
      f05: 3.7,
      f09: 4.4,
      f01: 3.1,
      f18: 0.17,
    },
  },
  'dev-rajhi-fintech': {
    signature: 'Suspicious Port Sweep at King Fahd Banking & Fintech Gateway',
    signatureAr: 'فحص سريع للمنافذ وتدفّق غير معتاد بالمركز المصرفي (طريق الملك فهد)',
    plainSummary:
      'The King Fahd Rd Banking & Fintech gateway spotted rapid multi-port probing and half-open connection bursts outside normal transaction flow.',
    plainSummaryAr:
      'رصدت بوابة المركز المصرفي والتقنية المالية على طريق الملك فهد فحصاً سريعاً لعدة منافذ ومحاولات اتصال معلّقة خارج النمط المالي المعتاد.',
    featureMultipliers: {
      f04: 20.5,
      f03: 6.9,
      f07: 13.8,
      f01: 4.9,
      f02: 1.98,
      f08: 6.5,
      f13: 3.1,
    },
  },
  'dev-kingdom-tower': {
    signature: 'Unauthorized Telemetry & Access Beaconing at Kingdom Centre Tower',
    signatureAr: 'نبضات تحكم مشفّرة ومحاولات اختراق ببوابة برج المملكة الذكية',
    plainSummary:
      'The Kingdom Centre smart access and telemetry gateway initiated encrypted external C2 beacons and irregular credential checks outside building operating hours.',
    plainSummaryAr:
      'رصدت بوابة المراقبة والتحكم الذكية في برج المملكة نبضات تحكم وسيطرة مشفّرة نحو خادم خارجي غير موثوق بالتزامن مع محاولات تحقق متلاحقة.',
    featureMultipliers: {
      f20: 16.8,
      f01: 5.4,
      f02: 2.11,
      f07: 14.5,
      f16: 12.1,
      f12: 4.1,
      f08: 7.2,
    },
  },
  'dev-faisaliah-tower': {
    signature: 'Anomalous Firmware & Energy Control Surge at Al Faisaliah Tower',
    signatureAr: 'حقن برمجي شاذ وتلاعب بوحدة الأنظمة والطاقة في برج الفيصلية',
    plainSummary:
      'Al Faisaliah Tower smart energy and building automation controller exhibited sudden control-plane overrides and unsigned firmware payload bursts.',
    plainSummaryAr:
      'سجّلت وحدة إدارة الأنظمة والطاقة الذكية في برج الفيصلية محاولة حقن برمجي غير مصرّح بها مع قفزة حادة في أوامر التحكم وتبدّل مسار التوجيه.',
    featureMultipliers: {
      f19: 15.8,
      f12: 4.6,
      f02: 2.09,
      f17: 5.6,
      f08: 8.1,
      f06: 3.8,
      f13: 3.7,
    },
  },
};

interface DynamicAttackVector {
  id: string;
  titleEn: string;
  titleAr: string;
  packetMultiplier: number;
  bandwidthMultiplier: number;
  cpuPercent: number;
  anomalyScore: number;
  reconstructionError: number;
  byteEntropy: number;
  featureMultipliers: Record<string, number>;
  buildSummaryEn: (device: IoTDevice) => string;
  buildSummaryAr: (device: IoTDevice) => string;
}

const DYNAMIC_ATTACK_VECTORS: DynamicAttackVector[] = [
  {
    id: 'zero-day-c2',
    titleEn: 'Zero-Day C2 Beaconing',
    titleAr: 'نبضات تحكم وسيطرة صفرية اليوم (Zero-Day C2 Beaconing)',
    packetMultiplier: 4.8,
    bandwidthMultiplier: 3.6,
    cpuPercent: 72,
    anomalyScore: 0.93,
    reconstructionError: 0.782,
    byteEntropy: 7.64,
    featureMultipliers: { f20: 16.5, f02: 2.1, f16: 12.4, f01: 5.1, f12: 4.2, f18: 0.21 },
    buildSummaryEn: (d) =>
      `Root cause: ${d.name} (${d.ipAddress}) in ${d.facilityZone} broke from its baseline heartbeat and initiated encrypted periodic C2 beacons toward an untrusted external endpoint.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: انحرفت الطرفية «${d.nameAr}» (${d.ipAddress}) في ${d.facilityZoneAr} عن بصمتها التشغيلية وبدأت بإرسال نبضات تحكم وسيطرة مشفّرة (C2 Beaconing) نحو عنوان خارجي غير موثوق.`,
  },
  {
    id: 'ddos-flood',
    titleEn: 'DDoS Packet Flood',
    titleAr: 'فيضان حزم تعطيل الخدمة الموزّع (DDoS Packet Flood)',
    packetMultiplier: 7.4,
    bandwidthMultiplier: 5.8,
    cpuPercent: 86,
    anomalyScore: 0.96,
    reconstructionError: 0.841,
    byteEntropy: 7.42,
    featureMultipliers: { f01: 6.4, f03: 7.8, f07: 16.9, f08: 9.2, f14: 0.08, f05: 4.2 },
    buildSummaryEn: (d) =>
      `Root cause: ${d.name} (${d.ipAddress}) in ${d.facilityZone} experienced an extreme SYN/packet flood surge (>6x normal rate) aimed at exhausting edge gateway buffers.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: تعرّضت الطرفية «${d.nameAr}» (${d.ipAddress}) في ${d.facilityZoneAr} لفيضان حزم كثيف ومتسارع (DDoS Flood) تجاوز خط الأساس بأكثر من 6 أضعاف لاستنزاف بوابة الحافة.`,
  },
  {
    id: 'firmware-injection',
    titleEn: 'Unauthorized Firmware Injection',
    titleAr: 'حقن برمجي غير مصرّح به في النواة (Unauthorized Firmware Injection)',
    packetMultiplier: 4.2,
    bandwidthMultiplier: 4.5,
    cpuPercent: 79,
    anomalyScore: 0.94,
    reconstructionError: 0.798,
    byteEntropy: 7.79,
    featureMultipliers: { f02: 2.18, f19: 15.6, f12: 4.7, f17: 5.5, f10: 4.1, f06: 3.7 },
    buildSummaryEn: (d) =>
      `Root cause: Unsigned encrypted binary chunks and abnormal control-plane route modifications targeted ${d.name} (${d.ipAddress}) in ${d.facilityZone}, indicating an unauthorized firmware injection attempt.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: رُصد تمرير مقاطع برمجية مشفّرة غير موقّعة مع تعديل غير مألوف في مسار أوامر التحكم نحو «${d.nameAr}» (${d.ipAddress}) في ${d.facilityZoneAr}، ما يطابق محاولة حقن برمجي في النواة.`,
  },
  {
    id: 'telemetry-exfiltration',
    titleEn: 'Anomalous Telemetry Exfiltration',
    titleAr: 'تهريب بيانات ومؤشرات تشغيلية شاذة (Anomalous Telemetry Exfiltration)',
    packetMultiplier: 5.2,
    bandwidthMultiplier: 6.4,
    cpuPercent: 75,
    anomalyScore: 0.91,
    reconstructionError: 0.754,
    byteEntropy: 7.71,
    featureMultipliers: { f08: 9.8, f02: 2.14, f13: 4.1, f09: 4.6, f05: 3.9, f18: 0.16 },
    buildSummaryEn: (d) =>
      `Root cause: ${d.name} (${d.ipAddress}) in ${d.facilityZone} abruptly opened high-entropy outbound transfers with elevated DNS lookups, signaling covert telemetry exfiltration.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: فتحت الطرفية «${d.nameAr}» (${d.ipAddress}) في ${d.facilityZoneAr} قناة إرسال صادرة عالية العشوائية مصحوبة باستعلامات DNS متكررة لتهريب البيانات الحساسة خارج النطاق الآمن.`,
  },
  {
    id: 'port-scanning',
    titleEn: 'Port Scanning & Lateral Probe',
    titleAr: 'استطلاع منافذ الشبكة والتسلل الجانبي (Port Scanning)',
    packetMultiplier: 5.6,
    bandwidthMultiplier: 3.2,
    cpuPercent: 71,
    anomalyScore: 0.92,
    reconstructionError: 0.768,
    byteEntropy: 6.89,
    featureMultipliers: { f04: 21.4, f03: 7.2, f07: 14.8, f01: 4.9, f16: 11.3, f13: 3.4 },
    buildSummaryEn: (d) =>
      `Root cause: ${d.name} (${d.ipAddress}) in ${d.facilityZone} launched rapid multi-port sweeps and half-open TCP probes attempting lateral movement across adjacent Riyadh zones.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: نفّذت الطرفية «${d.nameAr}» (${d.ipAddress}) في ${d.facilityZoneAr} مسحاً متسارعاً لعشرات المنافذ الداخلية ومحاولات اتصال معلّقة بهدف التسلل الجانبي نحو القطاعات المجاورة.`,
  },
];

const VEHICLE_ATTACK_VECTORS: DynamicAttackVector[] = [
  {
    id: 'gps-spoofing',
    titleEn: 'GPS Spoofing & False Coordinate Injection',
    titleAr: 'تزييف إحداثيات GPS (GPS Spoofing)',
    packetMultiplier: 5.2,
    bandwidthMultiplier: 3.8,
    cpuPercent: 77,
    anomalyScore: 0.95,
    reconstructionError: 0.812,
    byteEntropy: 7.49,
    featureMultipliers: { f01: 6.1, f16: 13.8, f19: 15.2, f02: 2.08, f12: 4.4, f17: 5.2 },
    buildSummaryEn: (d) =>
      `Root cause: Connected vehicle ${d.name} (${d.ipAddress}) received forged GNSS/GPS frames causing an abrupt spatial jump inconsistent with road speed and company route telemetry.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: رصد مُرقاب تزييف إحداثيات GPS (GPS Spoofing) على المركبة «${d.nameAr}» (${d.ipAddress}) عبر حقن حزم موقع مزيفة لا تتطابق مع سرعة المركبة أو مسارها المعتمد.`,
  },
  {
    id: 'route-deviation',
    titleEn: 'Critical Company Route Sequence Deviation',
    titleAr: 'انحراف حرج عن تسلسل مسار الشركة',
    packetMultiplier: 4.9,
    bandwidthMultiplier: 3.4,
    cpuPercent: 74,
    anomalyScore: 0.93,
    reconstructionError: 0.785,
    byteEntropy: 7.36,
    featureMultipliers: { f19: 16.4, f20: 14.2, f12: 4.8, f06: 3.9, f01: 5.3, f16: 11.6 },
    buildSummaryEn: (d) =>
      `Root cause: ${d.name} (${d.ipAddress}) skipped its authorized checkpoint sequence (1 → 2 → 3 → 4) while exchanging unverified routing directives.`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: سجّلت المركبة «${d.nameAr}» (${d.ipAddress}) انحرافاً حرجاً عن تسلسل نقاط التفتيش المعتمدة للشركة (١ ← ٢ ← ٣ ← ٤) بالتزامن مع أوامر توجيه غير موقّعة.`,
  },
  {
    id: 'obd-injection',
    titleEn: 'OBD/Telematics Command Injection Attempt',
    titleAr: 'محاولة حقن أوامر عبر وحدة اتصال المركبة (OBD/Telematics)',
    packetMultiplier: 6.4,
    bandwidthMultiplier: 4.6,
    cpuPercent: 83,
    anomalyScore: 0.96,
    reconstructionError: 0.834,
    byteEntropy: 7.72,
    featureMultipliers: { f02: 2.19, f04: 19.6, f07: 15.9, f03: 6.8, f10: 4.3, f20: 15.1 },
    buildSummaryEn: (d) =>
      `Root cause: Unauthorized CAN-bus / OBD-II command frames and encrypted outbound bursts targeted the telematics gateway of ${d.name} (${d.ipAddress}).`,
    buildSummaryAr: (d) =>
      `السبب الجذري ومسار الهجوم: رُصدت محاولة حقن أوامر خبيثة عبر وحدة اتصال المركبة (OBD/Telematics) في «${d.nameAr}» (${d.ipAddress}) تستهدف ناقل البيانات الداخلي CAN-Bus.`,
  },
];

function nowTimeStr(): string {
  return new Date().toTimeString().slice(0, 8);
}

function nowIsoStr(): string {
  return new Date().toISOString();
}

function createInitialDevices(): IoTDevice[] {
  return [
    {
      id: 'dev-abubakr-cam',
      enterprise: 'abu-bakr',
      enterpriseName: 'Abu Bakr Al Siddiq Rd',
      enterpriseNameAr: 'طريق أبو بكر الصديق',
      name: 'Abu Bakr Rd — Corridor Traffic IP Camera',
      nameAr: 'طريق أبو بكر الصديق — كاميرا مراقبة المحور المروري',
      category: 'IP Camera',
      facilityZone: 'Abu Bakr Al Siddiq Rd · An Narjis / North Corridor',
      facilityZoneAr: 'طريق أبو بكر الصديق · شمال الرياض (النرجس)',
      ipAddress: '10.11.4.21',
      macAddress: 'B8:27:EB:A4:11:21',
      edgeNode: 'Jetson Nano',
      protocol: 'RTSP / SRTP',
      status: 'normal',
      anomalyScore: 0.13,
      reconstructionError: 0.074,
      packetRatePps: 162,
      bandwidthKbps: 2080,
      baselinePacketRatePps: 162,
      baselineBandwidthKbps: 2080,
      cpuPercent: 27,
      memoryMb: 124,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Corridor Camera Stream Anomaly',
      defaultAttackTitleAr: 'شذوذ بث كاميرا طريق أبو بكر',
      topologyPos: { x: 616, y: 78 },
      geoCoords: { lat: 24.7945, lng: 46.6788 },
    },
    {
      id: 'dev-abubakr-sensor',
      enterprise: 'abu-bakr',
      enterpriseName: 'Abu Bakr Al Siddiq Rd',
      enterpriseNameAr: 'طريق أبو بكر الصديق',
      name: 'Abu Bakr Rd — Smart Road Flow Sensor',
      nameAr: 'طريق أبو بكر الصديق — حساس الحركة والمرور الذكي',
      category: 'Road Sensor',
      facilityZone: 'Abu Bakr Al Siddiq Rd · Al Rabi / Northern Ring',
      facilityZoneAr: 'طريق أبو بكر الصديق · الربيع والدائري الشمالي',
      ipAddress: '10.11.4.38',
      macAddress: '00:1D:60:4A:11:38',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'MQTT / TLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.064,
      packetRatePps: 46,
      bandwidthKbps: 178,
      baselinePacketRatePps: 46,
      baselineBandwidthKbps: 178,
      cpuPercent: 16,
      memoryMb: 60,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Road Sensor Drift',
      defaultAttackTitleAr: 'تلاعب بحساس المرور الذكي',
      topologyPos: { x: 644, y: 174 },
      geoCoords: { lat: 24.7705, lng: 46.6889 },
    },
    {
      id: 'dev-abubakr-meter',
      enterprise: 'abu-bakr',
      enterpriseName: 'Abu Bakr Al Siddiq Rd',
      enterpriseNameAr: 'طريق أبو بكر الصديق',
      name: 'Abu Bakr Rd — Smart Corridor Signal & Meter',
      nameAr: 'طريق أبو بكر الصديق — وحدة قياس الإشارات الذكية',
      category: 'Energy Meter',
      facilityZone: 'Abu Bakr Al Siddiq Rd · Al Mursalat & King Abdullah Rd',
      facilityZoneAr: 'طريق أبو بكر الصديق · تقاطع طريق الملك عبدالله',
      ipAddress: '10.11.4.52',
      macAddress: '00:1B:44:22:11:52',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'DLMS / CoAP',
      status: 'normal',
      anomalyScore: 0.09,
      reconstructionError: 0.056,
      packetRatePps: 34,
      bandwidthKbps: 118,
      baselinePacketRatePps: 34,
      baselineBandwidthKbps: 118,
      cpuPercent: 14,
      memoryMb: 54,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Corridor Signal Tampering',
      defaultAttackTitleAr: 'تلاعب بوحدة الإشارات',
      topologyPos: { x: 672, y: 282 },
      geoCoords: { lat: 24.7392, lng: 46.7012 },
    },
    {
      id: 'dev-metro-gate',
      enterprise: 'metro',
      enterpriseName: 'Riyadh Metro',
      enterpriseNameAr: 'المترو / قطار الرياض',
      name: 'Riyadh Metro — STC / Olaya Interchange Gate',
      nameAr: 'قطار الرياض — بوابة محطة العليا (STC) التحويلية',
      category: 'Electronic Door',
      facilityZone: 'STC Station (Blue + Red Lines) · Riyadh Metro',
      facilityZoneAr: 'محطة العليا STC (المسار الأزرق والأحمر) · قطار الرياض',
      ipAddress: '10.22.8.14',
      macAddress: 'E4:5F:01:22:08:14',
      edgeNode: 'Jetson Nano',
      protocol: 'OSDP / TLS',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.06,
      packetRatePps: 58,
      bandwidthKbps: 224,
      baselinePacketRatePps: 58,
      baselineBandwidthKbps: 224,
      cpuPercent: 18,
      memoryMb: 68,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Metro Gate Replay',
      defaultAttackTitleAr: 'اختراق بوابة عبور المترو',
      topologyPos: { x: 430, y: 272 },
      geoCoords: { lat: 24.7312, lng: 46.6634 },
    },
    {
      id: 'dev-metro-sensor',
      enterprise: 'metro',
      enterpriseName: 'Riyadh Metro',
      enterpriseNameAr: 'المترو / قطار الرياض',
      name: 'Riyadh Metro — Qasr Al Hokm Track Safety Sensor',
      nameAr: 'قطار الرياض — مستشعر سلامة مسار محطة قصر الحكم',
      category: 'Metro Sensor',
      facilityZone: 'Qasr Al Hokm Station (Blue + Orange Lines) · Riyadh Metro',
      facilityZoneAr: 'محطة قصر الحكم (المسار الأزرق والبرتقالي) · قطار الرياض',
      ipAddress: '10.22.8.29',
      macAddress: '00:1D:60:22:08:29',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'OPC-UA / TLS',
      status: 'normal',
      anomalyScore: 0.12,
      reconstructionError: 0.071,
      packetRatePps: 64,
      bandwidthKbps: 256,
      baselinePacketRatePps: 64,
      baselineBandwidthKbps: 256,
      cpuPercent: 20,
      memoryMb: 74,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Metro Sensor Anomaly',
      defaultAttackTitleAr: 'شذوذ بمستشعر مسار المترو',
      topologyPos: { x: 500, y: 465 },
      geoCoords: { lat: 24.6318, lng: 46.7134 },
    },
    {
      id: 'dev-metro-cam',
      enterprise: 'metro',
      enterpriseName: 'Riyadh Metro',
      enterpriseNameAr: 'المترو / قطار الرياض',
      name: 'Riyadh Metro — Al Hamra Station Platform Camera',
      nameAr: 'قطار الرياض — كاميرا رصيف محطة الحمراء',
      category: 'IP Camera',
      facilityZone: 'Al Hamra Station (Red + Purple Lines) · Riyadh Metro',
      facilityZoneAr: 'محطة الحمراء (المسار الأحمر والبنفسجي) · قطار الرياض',
      ipAddress: '10.22.8.44',
      macAddress: 'B8:27:EB:22:08:44',
      edgeNode: 'Jetson Nano',
      protocol: 'RTSP / SRTP',
      status: 'normal',
      anomalyScore: 0.14,
      reconstructionError: 0.082,
      packetRatePps: 154,
      bandwidthKbps: 1960,
      baselinePacketRatePps: 154,
      baselineBandwidthKbps: 1960,
      cpuPercent: 28,
      memoryMb: 120,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Metro Camera Probe',
      defaultAttackTitleAr: 'فحص كاميرا رصيف المترو',
      topologyPos: { x: 835, y: 224 },
      geoCoords: { lat: 24.7642, lng: 46.7645 },
    },
    {
      id: 'dev-metro-kafd-code',
      enterprise: 'metro',
      enterpriseName: 'Riyadh Metro',
      enterpriseNameAr: 'المترو / قطار الرياض',
      name: 'Riyadh Metro — CODE · KAFD Financial Station',
      nameAr: 'قطار الرياض — كود · أبراج المالية / محطة المركز المالي',
      category: 'Electronic Door',
      facilityZone: 'CODE · KAFD Financial Center Station · North Riyadh',
      facilityZoneAr: 'كود · أبراج المالية / محطة المركز المالي · شمال الرياض',
      ipAddress: '10.22.8.61',
      macAddress: 'E4:5F:01:22:08:61',
      edgeNode: 'Jetson Nano',
      protocol: 'OSDP / TLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.066,
      packetRatePps: 54,
      bandwidthKbps: 212,
      baselinePacketRatePps: 54,
      baselineBandwidthKbps: 212,
      cpuPercent: 19,
      memoryMb: 72,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'CODE · KAFD Financial Station Alert',
      defaultAttackTitleAr: 'تهديد في كود · أبراج المالية / محطة المركز المالي',
      topologyPos: { x: 372, y: 112 },
      geoCoords: { lat: 24.768, lng: 46.6436 },
    },
    {
      id: 'dev-metro-salman',
      enterprise: 'metro',
      enterpriseName: 'Riyadh Metro',
      enterpriseNameAr: 'المترو / قطار الرياض',
      name: 'Riyadh Metro — King Salman Oasis Station',
      nameAr: 'قطار الرياض — محطة واحة الملك سلمان',
      category: 'Metro Sensor',
      facilityZone: 'King Salman Oasis · King Abdullah Rd Corridor',
      facilityZoneAr: 'محطة واحة الملك سلمان · محور طريق الملك عبدالله',
      ipAddress: '10.22.8.74',
      macAddress: '00:1D:60:22:08:74',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'OPC-UA / TLS',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.062,
      packetRatePps: 49,
      bandwidthKbps: 194,
      baselinePacketRatePps: 49,
      baselineBandwidthKbps: 194,
      cpuPercent: 17,
      memoryMb: 66,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'King Salman Oasis Station Alert',
      defaultAttackTitleAr: 'تهديد في محطة واحة الملك سلمان',
      topologyPos: { x: 356, y: 295 },
      geoCoords: { lat: 24.7166, lng: 46.6388 },
    },
    {
      id: 'dev-kafd-gate',
      enterprise: 'kafd',
      enterpriseName: 'KAFD / Financial District',
      enterpriseNameAr: 'المالية / كافد (KAFD)',
      name: 'KAFD — Financial Tower Electronic Gate',
      nameAr: 'المالية (كافد) — البوابة الإلكترونية للبرج الرئيسي',
      category: 'Electronic Door',
      facilityZone: 'KAFD Interchange · King Fahd Rd & Northern Ring',
      facilityZoneAr: 'حي المال والأعمال (كافد KAFD) · شمال الرياض',
      ipAddress: '10.33.15.12',
      macAddress: 'E4:5F:01:33:15:12',
      edgeNode: 'Jetson Nano',
      protocol: 'OSDP / TLS',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.061,
      packetRatePps: 36,
      bandwidthKbps: 138,
      baselinePacketRatePps: 36,
      baselineBandwidthKbps: 138,
      cpuPercent: 15,
      memoryMb: 58,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'KAFD Gate Timing Probe',
      defaultAttackTitleAr: 'اختراق البوابة الإلكترونية بالمالية',
      topologyPos: { x: 348, y: 88 },
      geoCoords: { lat: 24.7752, lng: 46.6322 },
    },
    {
      id: 'dev-kafd-hvac',
      enterprise: 'kafd',
      enterpriseName: 'KAFD / Financial District',
      enterpriseNameAr: 'المالية / كافد (KAFD)',
      name: 'KAFD — Smart Tower District HVAC Unit',
      nameAr: 'المالية (كافد) — وحدة التكييف المركزي الذكية',
      category: 'Smart HVAC',
      facilityZone: 'KAFD District Cooling · King Fahd Corridor',
      facilityZoneAr: 'التبريد المركزي · المالية / كافد (KAFD)',
      ipAddress: '10.33.15.27',
      macAddress: 'B8:27:EB:33:15:27',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'BACnet / MQTT',
      status: 'normal',
      anomalyScore: 0.12,
      reconstructionError: 0.075,
      packetRatePps: 44,
      bandwidthKbps: 186,
      baselinePacketRatePps: 44,
      baselineBandwidthKbps: 186,
      cpuPercent: 17,
      memoryMb: 64,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'KAFD HVAC Override',
      defaultAttackTitleAr: 'تلاعب بالتكييف المركزي بالمالية',
      topologyPos: { x: 442, y: 158 },
      geoCoords: { lat: 24.7662, lng: 46.6525 },
    },
    {
      id: 'dev-kafd-meter',
      enterprise: 'kafd',
      enterpriseName: 'KAFD / Financial District',
      enterpriseNameAr: 'المالية / كافد (KAFD)',
      name: 'KAFD — Smart Financial District Power Meter',
      nameAr: 'المالية (كافد) — عداد الطاقة الذكي لمركز الأعمال',
      category: 'Energy Meter',
      facilityZone: 'KAFD Substation Wing · North-Central Riyadh',
      facilityZoneAr: 'محطة الطاقة · المالية / كافد (KAFD)',
      ipAddress: '10.33.15.41',
      macAddress: '00:1B:44:33:15:41',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'IEC-61850 / CoAP',
      status: 'normal',
      anomalyScore: 0.09,
      reconstructionError: 0.055,
      packetRatePps: 38,
      bandwidthKbps: 144,
      baselinePacketRatePps: 38,
      baselineBandwidthKbps: 144,
      cpuPercent: 16,
      memoryMb: 62,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'KAFD Power Meter Spoofing',
      defaultAttackTitleAr: 'تلاعب بعداد طاقة المالية',
      topologyPos: { x: 322, y: 192 },
      geoCoords: { lat: 24.7548, lng: 46.6318 },
    },
    {
      id: 'dev-gate-diplomatic',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Riyadh Electronic Gates & Facilities',
      enterpriseNameAr: 'بوابات إلكترونية ومواقع الرياض',
      name: 'Riyadh Facilities — Diplomatic Quarter Electronic Gate',
      nameAr: 'بوابة إلكترونية — مدخل المنشآت والحي الدبلوماسي',
      category: 'Electronic Door',
      facilityZone: 'Al Safarat (Diplomatic Quarter) · West Riyadh',
      facilityZoneAr: 'البوابات الإلكترونية · حي السفارات غرب الرياض',
      ipAddress: '10.44.20.19',
      macAddress: 'E4:5F:01:44:20:19',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'Wiegand-IP / TCP',
      status: 'normal',
      anomalyScore: 0.09,
      reconstructionError: 0.054,
      packetRatePps: 26,
      bandwidthKbps: 92,
      baselinePacketRatePps: 26,
      baselineBandwidthKbps: 92,
      cpuPercent: 14,
      memoryMb: 52,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Facility Gate Brute-Force',
      defaultAttackTitleAr: 'محاولات فتح البوابة الإلكترونية',
      topologyPos: { x: 145, y: 435 },
      geoCoords: { lat: 24.6792, lng: 46.6258 },
    },
    {
      id: 'dev-facility-storage',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Riyadh Electronic Gates & Facilities',
      enterpriseNameAr: 'بوابات إلكترونية ومواقع الرياض',
      name: 'Riyadh Facilities — Edge Storage & Vault Node',
      nameAr: 'مواقع الرياض — وحدة التخزين والأرشيف الطرفي',
      category: 'Storage Unit',
      facilityZone: 'South-West Operations Vault · Riyadh',
      facilityZoneAr: 'مركز البيانات الطرفي · جنوب غرب الرياض',
      ipAddress: '10.44.20.33',
      macAddress: 'DC:A6:32:44:20:33',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'OPC-UA / TLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.067,
      packetRatePps: 62,
      bandwidthKbps: 312,
      baselinePacketRatePps: 62,
      baselineBandwidthKbps: 312,
      cpuPercent: 21,
      memoryMb: 82,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Storage Data Exfiltration',
      defaultAttackTitleAr: 'ارتفاع غير طبيعي ببيانات التخزين',
      topologyPos: { x: 315, y: 542 },
      geoCoords: { lat: 24.6145, lng: 46.6482 },
    },
    {
      id: 'dev-gw-riyadh',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Riyadh Electronic Gates & Facilities',
      enterpriseNameAr: 'بوابات إلكترونية ومواقع الرياض',
      name: 'Morqab Riyadh — Central Edge Gateway Hub',
      nameAr: 'مركز مُرقاب — بوابة الحافة المركزية بالرياض',
      category: 'Edge Gateway',
      facilityZone: 'King Fahd Spine · Riyadh Core',
      facilityZoneAr: 'محور طريق الملك فهد · قلب الرياض',
      ipAddress: '10.44.1.1',
      macAddress: '00:04:4B:E2:55:01',
      edgeNode: 'Pi 4B + Jetson Hub',
      protocol: 'INT8 ASAE-DNN Hub',
      status: 'normal',
      anomalyScore: 0.15,
      reconstructionError: 0.091,
      packetRatePps: 365,
      bandwidthKbps: 2940,
      baselinePacketRatePps: 365,
      baselineBandwidthKbps: 2940,
      cpuPercent: 31,
      memoryMb: 210,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Cross-District Lateral Probe',
      defaultAttackTitleAr: 'تسلل جانبي عبر البوابة المركزية',
      topologyPos: { x: 375, y: 385 },
      geoCoords: { lat: 24.6725, lng: 46.6922 },
    },
    {
      id: 'dev-sabic-gw',
      enterprise: 'sabic',
      enterpriseName: 'SABIC HQ · Qurtubah',
      enterpriseNameAr: 'سابك (SABIC) · قرطبة',
      name: 'SABIC HQ — Industrial Telemetry Gateway',
      nameAr: 'سابك (SABIC) — بوابة القياس والتحكم الصناعي',
      category: 'Storage Unit',
      facilityZone: 'SABIC HQ · Qurtubah / Airport Corridor',
      facilityZoneAr: 'المقر الرئيسي لشركة سابك · قرطبة ومحور المطار',
      ipAddress: '10.55.10.14',
      macAddress: '00:1B:44:55:10:14',
      edgeNode: 'Jetson Nano',
      protocol: 'OPC-UA / TLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.064,
      packetRatePps: 94,
      bandwidthKbps: 640,
      baselinePacketRatePps: 94,
      baselineBandwidthKbps: 640,
      cpuPercent: 22,
      memoryMb: 92,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'SABIC Gateway Port Sweep',
      defaultAttackTitleAr: 'فحص منافذ بوابة سابك',
      topologyPos: { x: 740, y: 92 },
      geoCoords: { lat: 24.796, lng: 46.72 },
    },
    {
      id: 'dev-sabic-sensor',
      enterprise: 'sabic',
      enterpriseName: 'SABIC HQ · Qurtubah',
      enterpriseNameAr: 'سابك (SABIC) · قرطبة',
      name: 'SABIC — Facility Safety & Pressure Sensor',
      nameAr: 'سابك (SABIC) — مستشعر السلامة والضغط الميداني',
      category: 'Pressure Sensor',
      facilityZone: 'SABIC Operations Wing · East Qurtubah',
      facilityZoneAr: 'مجمع سابك · شرق قرطبة',
      ipAddress: '10.55.10.28',
      macAddress: '00:1D:60:55:10:28',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'MQTT / TLS',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.059,
      packetRatePps: 42,
      bandwidthKbps: 164,
      baselinePacketRatePps: 42,
      baselineBandwidthKbps: 164,
      cpuPercent: 16,
      memoryMb: 60,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'SABIC Pressure Sensor Drift',
      defaultAttackTitleAr: 'تلاعب بمستشعر السلامة في سابك',
      topologyPos: { x: 790, y: 74 },
      geoCoords: { lat: 24.8035, lng: 46.7325 },
    },
    {
      id: 'dev-aramco-ops',
      enterprise: 'aramco-energy',
      enterpriseName: 'Saudi Aramco · Al Takhassousi',
      enterpriseNameAr: 'أرامكو السعودية · التخصصي',
      name: 'Saudi Aramco — Riyadh Operations & Energy Node',
      nameAr: 'أرامكو السعودية — وحدة مراقبة التشغيل والطاقة',
      category: 'Pipeline Pump',
      facilityZone: 'Saudi Aramco Riyadh · Al Takhassousi Corridor',
      facilityZoneAr: 'أرامكو السعودية بالرياض · محور التخصصي والمؤتمرات',
      ipAddress: '10.66.12.18',
      macAddress: '00:04:4B:66:12:18',
      edgeNode: 'Jetson Nano',
      protocol: 'Modbus-TLS / OPC-UA',
      status: 'normal',
      anomalyScore: 0.12,
      reconstructionError: 0.068,
      packetRatePps: 76,
      bandwidthKbps: 420,
      baselinePacketRatePps: 76,
      baselineBandwidthKbps: 420,
      cpuPercent: 21,
      memoryMb: 86,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Aramco Energy Control Surge',
      defaultAttackTitleAr: 'أوامر غير مألوفة بوحدة أرامكو',
      topologyPos: { x: 255, y: 315 },
      geoCoords: { lat: 24.6965, lng: 46.6625 },
    },
    {
      id: 'dev-aramco-gate',
      enterprise: 'aramco-energy',
      enterpriseName: 'Saudi Aramco · Al Takhassousi',
      enterpriseNameAr: 'أرامكو السعودية · التخصصي',
      name: 'Saudi Aramco — Al Mutamarat Smart Access Gate',
      nameAr: 'أرامكو السعودية — البوابة الذكية وحساس المرافق',
      category: 'Electronic Door',
      facilityZone: 'Al Mutamarat · Aramco Riyadh Wing',
      facilityZoneAr: 'حي المؤتمرات · مرافق أرامكو الرياض',
      ipAddress: '10.66.12.34',
      macAddress: 'E4:5F:01:66:12:34',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'OSDP / TLS',
      status: 'normal',
      anomalyScore: 0.09,
      reconstructionError: 0.055,
      packetRatePps: 38,
      bandwidthKbps: 142,
      baselinePacketRatePps: 38,
      baselineBandwidthKbps: 142,
      cpuPercent: 15,
      memoryMb: 58,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Aramco Smart Gate Probes',
      defaultAttackTitleAr: 'محاولات تجاوز بوابة أرامكو',
      topologyPos: { x: 215, y: 350 },
      geoCoords: { lat: 24.6885, lng: 46.6525 },
    },
    {
      id: 'dev-habib-icu',
      enterprise: 'healthcare',
      enterpriseName: 'Dr. Sulaiman Al Habib · Al Olaya',
      enterpriseNameAr: 'مستشفى د. سليمان الحبيب · العليا',
      name: 'Dr. Sulaiman Al Habib — Olaya Smart Ward & HVAC Monitor',
      nameAr: 'مستشفى د. سليمان الحبيب — مراقب بيئة العناية والأجنحة (العليا)',
      category: 'Smart HVAC',
      facilityZone: 'Dr. Sulaiman Al Habib Hospital · Al Olaya / King Fahd Rd',
      facilityZoneAr: 'مستشفى د. سليمان الحبيب · العليا وطريق الملك فهد',
      ipAddress: '10.77.8.15',
      macAddress: 'B8:27:EB:77:08:15',
      edgeNode: 'Jetson Nano',
      protocol: 'HL7-TLS / BACnet',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.058,
      packetRatePps: 52,
      bandwidthKbps: 218,
      baselinePacketRatePps: 52,
      baselineBandwidthKbps: 218,
      cpuPercent: 18,
      memoryMb: 70,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Hospital Ward Telemetry Anomaly',
      defaultAttackTitleAr: 'شذوذ مراقبة أجنحة المستشفى',
      topologyPos: { x: 355, y: 325 },
      geoCoords: { lat: 24.6922, lng: 46.6785 },
    },
    {
      id: 'dev-habib-power',
      enterprise: 'healthcare',
      enterpriseName: 'Dr. Sulaiman Al Habib · Al Olaya',
      enterpriseNameAr: 'مستشفى د. سليمان الحبيب · العليا',
      name: 'Dr. Sulaiman Al Habib — Hospital Backup Power Meter',
      nameAr: 'مستشفى د. سليمان الحبيب — محطة الطاقة الاحتياطية بالمستشفى',
      category: 'Energy Meter',
      facilityZone: 'Medical Critical Power Wing · Al Olaya',
      facilityZoneAr: 'جناح الطاقة الحرجة بالمستشفى · العليا',
      ipAddress: '10.77.8.42',
      macAddress: '00:1B:44:77:08:42',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'IEC-61850 / CoAP',
      status: 'normal',
      anomalyScore: 0.09,
      reconstructionError: 0.054,
      packetRatePps: 36,
      bandwidthKbps: 136,
      baselinePacketRatePps: 36,
      baselineBandwidthKbps: 136,
      cpuPercent: 14,
      memoryMb: 56,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Hospital Power Meter Anomaly',
      defaultAttackTitleAr: 'شذوذ محطة طاقة المستشفى',
      topologyPos: { x: 342, y: 362 },
      geoCoords: { lat: 24.6838, lng: 46.6745 },
    },
    {
      id: 'dev-stc-core',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Saudi Enterprises & Gates',
      enterpriseNameAr: 'المؤسسات والخدمات والبوابات',
      name: 'STC Telecom Core — Al Mursalat Edge Server',
      nameAr: 'مجمع اتصالات STC — خادم الحافة وبوابة المرسلات',
      category: 'Storage Unit',
      facilityZone: 'STC Al Mursalat Campus · North-Central Riyadh',
      facilityZoneAr: 'مجمع الاتصالات (STC) · حي المرسلات',
      ipAddress: '10.44.30.11',
      macAddress: 'DC:A6:32:44:30:11',
      edgeNode: 'Jetson Nano',
      protocol: 'SNMPv3 / TLS',
      status: 'normal',
      anomalyScore: 0.12,
      reconstructionError: 0.07,
      packetRatePps: 128,
      bandwidthKbps: 980,
      baselinePacketRatePps: 128,
      baselineBandwidthKbps: 980,
      cpuPercent: 25,
      memoryMb: 112,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'STC Edge Server Outbound Spike',
      defaultAttackTitleAr: 'تدفّق غير معتاد بخادم STC',
      topologyPos: { x: 470, y: 195 },
      geoCoords: { lat: 24.7495, lng: 46.6635 },
    },
    {
      id: 'dev-rajhi-fintech',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Saudi Enterprises & Gates',
      enterpriseNameAr: 'المؤسسات والخدمات والبوابات',
      name: 'Saudi Banking & Fintech Hub — King Fahd Rd Gateway',
      nameAr: 'المركز المصرفي والتقنية المالية — بوابة طريق الملك فهد',
      category: 'Grid Transformer',
      facilityZone: 'Banking & Fintech Corridor · As Sulaymaniyah',
      facilityZoneAr: 'محور البنوك والتقنية المالية · السليمانية',
      ipAddress: '10.44.30.58',
      macAddress: '00:04:4B:44:30:58',
      edgeNode: 'Jetson Nano',
      protocol: 'HTTPS / mTLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.065,
      packetRatePps: 112,
      bandwidthKbps: 840,
      baselinePacketRatePps: 112,
      baselineBandwidthKbps: 840,
      cpuPercent: 23,
      memoryMb: 98,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Banking Gateway Port Probe',
      defaultAttackTitleAr: 'فحص منافذ المركز المصرفي',
      topologyPos: { x: 448, y: 295 },
      geoCoords: { lat: 24.7068, lng: 46.6935 },
    },
    {
      id: 'dev-kingdom-tower',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Riyadh Landmarks & Electronic Gates',
      enterpriseNameAr: 'المعالم والبوابات الإلكترونية بالرياض',
      name: 'Kingdom Centre — Smart Tower Access & Edge Gateway',
      nameAr: 'برج المملكة — بوابة المراقبة والتحكم الذكية',
      category: 'Electronic Door',
      facilityZone: 'Kingdom Centre Tower · Al Olaya / King Fahd Rd',
      facilityZoneAr: 'برج المملكة · العليا وطريق الملك فهد',
      ipAddress: '10.44.35.10',
      macAddress: 'E4:5F:01:44:35:10',
      edgeNode: 'Jetson Nano',
      protocol: 'OSDP / mTLS',
      status: 'normal',
      anomalyScore: 0.1,
      reconstructionError: 0.059,
      packetRatePps: 84,
      bandwidthKbps: 510,
      baselinePacketRatePps: 84,
      baselineBandwidthKbps: 510,
      cpuPercent: 19,
      memoryMb: 78,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Kingdom Centre C2 Beaconing',
      defaultAttackTitleAr: 'شذوذ ببوابة برج المملكة الذكية',
      topologyPos: { x: 398, y: 282 },
      geoCoords: { lat: 24.7113, lng: 46.6744 },
    },
    {
      id: 'dev-faisaliah-tower',
      enterprise: 'riyadh-gates',
      enterpriseName: 'Riyadh Landmarks & Electronic Gates',
      enterpriseNameAr: 'المعالم والبوابات الإلكترونية بالرياض',
      name: 'Al Faisaliah Tower — Smart Building & Energy Controller',
      nameAr: 'برج الفيصلية — وحدة إدارة الأنظمة والطاقة الذكية',
      category: 'Smart HVAC',
      facilityZone: 'Al Faisaliah Tower · Al Olaya Spine',
      facilityZoneAr: 'برج الفيصلية · محور العليا',
      ipAddress: '10.44.35.24',
      macAddress: 'B8:27:EB:44:35:24',
      edgeNode: 'Raspberry Pi 4B',
      protocol: 'BACnet / TLS',
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.062,
      packetRatePps: 68,
      bandwidthKbps: 380,
      baselinePacketRatePps: 68,
      baselineBandwidthKbps: 380,
      cpuPercent: 18,
      memoryMb: 70,
      lastSeen: nowTimeStr(),
      activeEventId: null,
      defaultAttackTitle: 'Al Faisaliah Firmware & Control Surge',
      defaultAttackTitleAr: 'تلاعب بأنظمة برج الفيصلية',
      topologyPos: { x: 422, y: 338 },
      geoCoords: { lat: 24.6904, lng: 46.6852 },
    },
  ];
}

function buildNormalStream(devices: IoTDevice[]): TelemetryPoint[] {
  const points: TelemetryPoint[] = [];
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const t = new Date(now - i * 1000);
    const baseErr = 0.072 + Math.sin(i * 0.45) * 0.016 + (Math.random() - 0.5) * 0.012;
    points.push({
      timestamp: t.toTimeString().slice(0, 8),
      tick: 30 - i,
      packetRatePps: Math.round(78 + Math.sin(i * 0.35) * 14 + (Math.random() - 0.5) * 10),
      reconstructionError: Number(Math.max(0.03, baseErr).toFixed(3)),
      threshold: 0.35,
      byteEntropy: Number((3.82 + Math.sin(i * 0.3) * 0.16).toFixed(2)),
      anomalyScore: Number(Math.min(0.24, Math.max(0.06, baseErr * 1.65)).toFixed(2)),
      xaiLatencyMs: 88,
      activeDeviceId: devices[0].id,
      isAttackFrame: false,
    });
  }
  return points;
}

function computeCosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 1;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function randomSub100Ms(min = 22, max = 89): number {
  const lo = Math.max(10, Math.min(95, Math.round(min)));
  const hi = Math.max(lo, Math.min(98, Math.round(max)));
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function buildExplanation(
  device: IoTDevice,
  eventId: string,
  isAttack: boolean,
  noiseEpsilon = 0,
  customLatencyMs?: number,
  attackVector?: DynamicAttackVector
): XaiExplanation {
  const profile =
    DEVICE_ATTACK_PROFILES[device.id] ?? DEVICE_ATTACK_PROFILES['dev-abubakr-cam'];
  const activeMultipliers = attackVector?.featureMultipliers ?? profile.featureMultipliers;
  const activeSignature = attackVector?.titleEn ?? profile.signature;
  const activeSignatureAr = attackVector?.titleAr ?? profile.signatureAr;
  const activeSummary = attackVector ? attackVector.buildSummaryEn(device) : profile.plainSummary;
  const activeSummaryAr = attackVector
    ? attackVector.buildSummaryAr(device)
    : profile.plainSummaryAr;

  const attributions: FeatureAttribution[] = ASAE_L1_SELECTED_FEATURES.map((spec, idx) => {
    const mult = isAttack
      ? activeMultipliers[spec.id] ?? 1.12
      : 1 + ((idx % 3) - 1) * 0.05;
    const observedValue = Number((spec.normalBaseline * mult).toFixed(2));

    let rawWeight = 0;
    if (isAttack) {
      if (activeMultipliers[spec.id]) {
        const deviation = Math.abs(mult - 1);
        rawWeight = Number(
          Math.min(0.44, (0.065 + deviation * 0.042) * spec.l1RegularizationWeight).toFixed(3)
        );
      } else {
        rawWeight = 0;
      }
    } else {
      rawWeight = Number((0.08 + spec.l1RegularizationWeight * 0.14).toFixed(3));
    }

    const pseudoRand = Math.sin((idx + 1) * 12.9898 + noiseEpsilon * 78.233);
    const perturbationDelta = noiseEpsilon > 0 ? rawWeight * noiseEpsilon * 0.42 * pseudoRand : 0;
    const perturbedWeight = Number(Math.max(0, rawWeight + perturbationDelta).toFixed(3));

    return {
      featureId: spec.id,
      code: spec.code,
      label: spec.label,
      labelAr: spec.labelAr,
      plainDescription: spec.plainDescription,
      plainDescriptionAr: spec.plainDescriptionAr,
      observedValue,
      baselineValue: spec.normalBaseline,
      unit: spec.unit,
      weight: rawWeight,
      perturbedWeight,
    };
  });

  attributions.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  const baseVec = attributions.map((a) => a.weight);
  const pertVec = attributions.map((a) => a.perturbedWeight ?? a.weight);
  const cosineStability = Number(Math.max(0.9, computeCosineSimilarity(baseVec, pertVec)).toFixed(3));

  const top5Base = attributions.slice(0, 5).map((a) => a.featureId);
  const top5Pert = [...attributions]
    .sort((a, b) => Math.abs(b.perturbedWeight ?? b.weight) - Math.abs(a.perturbedWeight ?? a.weight))
    .slice(0, 5)
    .map((a) => a.featureId);
  const preservedCount = top5Base.filter((id) => top5Pert.includes(id)).length;
  const topKRetention = Math.round((preservedCount / 5) * 100);

  return {
    eventId,
    deviceId: device.id,
    deviceName: device.name,
    deviceNameAr: device.nameAr,
    timestamp: nowTimeStr(),
    decision: isAttack ? 'Zero-Day Intrusion' : 'Normal Profile',
    attackSignature: isAttack ? activeSignature : 'Normal Safe Operation',
    attackSignatureAr: isAttack ? activeSignatureAr : 'تشغيل آمن ومستقر ضمن خط الأساس',
    plainSummary: isAttack
      ? activeSummary
      : 'Everything looks normal: traffic volume, message timing, and connection patterns match safe everyday activity.',
    plainSummaryAr: isAttack
      ? activeSummaryAr
      : 'جميع المؤشرات السلوكية مطابقة لخط الأساس الآمن: معدل تدفّق الحزم وتوقيت الإرسال وعناوين الاتصال ضمن النطاق المعتمد.',
    anomalyScore: device.anomalyScore,
    reconstructionThreshold: 0.35,
    modelRecallContext: 97.35,
    latencyMs: customLatencyMs ?? (isAttack ? randomSub100Ms(24, 89) : randomSub100Ms(22, 68)),
    baselineLatencyMs: 196,
    faithfulnessAuc: 92,
    robustnessRating: cosineStability >= 0.92 ? 'High' : 'Moderate',
    cosineStability,
    topKRetention,
    attributions,
  };
}

export class MockEdgeIdsService implements EdgeIdsService {
  private devices: IoTDevice[] = createInitialDevices();
  private vehicles: ConnectedVehicle[] = createInitialVehicles();
  private stream: TelemetryPoint[] = [];
  private explanations: Map<string, XaiExplanation> = new Map();
  private eventVectors: Map<string, DynamicAttackVector> = new Map();
  private auditLogs: AuditLogEntry[] = [];
  private tickCounter = 31;
  private attackRotation = 0;
  private lastSimulatedDeviceId: string | null = null;
  private lastAttackVectorId: string | null = null;
  private lastVehicleVectorId: string | null = null;

  constructor() {
    this.stream = buildNormalStream(this.devices);
    for (const dev of this.devices) {
      const evtId = `evt-base-${dev.id}`;
      dev.activeEventId = evtId;
      this.explanations.set(evtId, buildExplanation(dev, evtId, false));
    }
    for (const veh of this.vehicles) {
      const evtId = `evt-base-${veh.id}`;
      this.explanations.set(evtId, buildExplanation(vehicleToIoTDevice(veh), evtId, false));
    }
    this.auditLogs = [
      {
        id: 'log-init-01',
        timestamp: nowIsoStr(),
        deviceId: 'dev-gw-riyadh',
        deviceName: 'Morqab Riyadh Central Edge Hub',
        deviceNameAr: 'مركز مُرقاب — بوابة الحافة المركزية بالرياض',
        deviceIp: '10.44.1.1',
        action: 'Environment Reset',
        triggerSource: 'Manual Operator',
        anomalyScore: 0.15,
        xaiLatencyMs: 88,
        topFeaturesSummary: ['flow_iat_std (normal)', 'payload_entropy (normal)'],
        rationale:
          'Initialized city-wide Riyadh edge monitoring across all 24 sites and corridors.',
        rationaleAr:
          'تمت تهيئة المراقبة السلوكية الاستباقية لجميع الطرفيات والمواقع الـ 24 في مدينة الرياض بأمان.',
      },
    ];
  }

  public advanceTick(selectedDeviceId?: string): {
    devices: IoTDevice[];
    stream: TelemetryPoint[];
  } {
    this.tickCounter += 1;
    const focusDev =
      this.devices.find((d) => d.id === selectedDeviceId) ||
      this.devices.find((d) => d.status === 'alert') ||
      this.devices[0];

    this.devices = this.devices.map((dev) => {
      if (dev.status === 'isolated') {
        return {
          ...dev,
          packetRatePps: 0,
          bandwidthKbps: 0,
          reconstructionError: 0.0,
          anomalyScore: 0.0,
          lastSeen: nowTimeStr(),
        };
      }
      if (dev.status === 'alert') {
        const jitterErr = Number((0.73 + Math.sin(this.tickCounter * 0.9) * 0.07).toFixed(3));
        const jitterScore = Number(
          Math.min(0.98, 0.9 + Math.sin(this.tickCounter * 0.7) * 0.04).toFixed(2)
        );
        return {
          ...dev,
          reconstructionError: jitterErr,
          anomalyScore: jitterScore,
          packetRatePps: Math.max(
            210,
            Math.round(dev.packetRatePps * 0.95 + 28 + (Math.random() - 0.5) * 24)
          ),
          cpuPercent: Math.min(92, Math.round(66 + Math.random() * 12)),
          lastSeen: nowTimeStr(),
        };
      }
      const normalErr = Number((0.066 + (Math.random() - 0.5) * 0.02).toFixed(3));
      const normalScore = Number(Math.max(0.06, Math.min(0.22, normalErr * 1.7)).toFixed(2));
      return {
        ...dev,
        reconstructionError: Math.max(0.035, normalErr),
        anomalyScore: normalScore,
        packetRatePps: Math.max(16, Math.round(dev.packetRatePps + (Math.random() - 0.5) * 6)),
        lastSeen: nowTimeStr(),
      };
    });

    const updatedFocus = this.devices.find((d) => d.id === focusDev.id) || this.devices[0];
    const isAttackFrame = updatedFocus.status === 'alert';

    const newPoint: TelemetryPoint = {
      timestamp: nowTimeStr(),
      tick: this.tickCounter,
      packetRatePps: updatedFocus.packetRatePps,
      reconstructionError: updatedFocus.reconstructionError,
      threshold: 0.35,
      byteEntropy: isAttackFrame
        ? Number((7.48 + (Math.random() - 0.5) * 0.24).toFixed(2))
        : Number((3.82 + (Math.random() - 0.5) * 0.2).toFixed(2)),
      anomalyScore: updatedFocus.anomalyScore,
      xaiLatencyMs: 88,
      activeDeviceId: updatedFocus.id,
      isAttackFrame,
    };

    this.stream = [...this.stream.slice(1), newPoint];
    return {
      devices: this.devices,
      stream: this.stream,
    };
  }

  public getVehicles(): ConnectedVehicle[] {
    return this.vehicles;
  }

  public advanceVehicles(): ConnectedVehicle[] {
    this.vehicles = advanceVehiclesTick(this.vehicles);
    return this.vehicles;
  }

  public upsertLiveEdgeDevice(record: LiveEdgeDeviceRecord): {
    device: IoTDevice;
    devices: IoTDevice[];
    explanation?: XaiExplanation;
    auditLogs: AuditLogEntry[];
    triggeredAnomaly: boolean;
  } {
    const zoneLabel = ZONE_LABELS[record.zone] ?? ZONE_LABELS.kafd;
    const existing = this.devices.find((d) => d.id === record.deviceId);
    const isAlert = record.status === 'alert' || record.isAnomaly;
    const isIsolated = record.status === 'isolated';

    const eventId = isAlert
      ? existing?.activeEventId && existing.status === 'alert'
        ? existing.activeEventId
        : `evt-live-${Date.now().toString().slice(-5)}`
      : existing?.activeEventId ?? `evt-base-${record.deviceId}`;

    const liveDevice: IoTDevice = {
      id: record.deviceId,
      enterprise: record.zone,
      enterpriseName: zoneLabel.en,
      enterpriseNameAr: zoneLabel.ar,
      name: `${record.deviceName} [Live Edge]`,
      nameAr: `${record.deviceName} [طرفية حية]`,
      category: 'Edge Gateway',
      facilityZone: `Live Wi-Fi Edge (${record.sourceKind})`,
      facilityZoneAr: `طرفية حافة حية عبر الشبكة (${record.sourceKind})`,
      ipAddress: existing?.ipAddress ?? `192.168.1.${Math.floor(110 + (record.deviceId.length * 7) % 120)}`,
      macAddress: existing?.macAddress ?? 'LIVE:ED:GE:00:01',
      edgeNode: record.sourceKind === 'raspberry-pi' ? 'Raspberry Pi 4B' : record.sourceKind === 'esp32' ? 'ESP32 Wi-Fi' : 'Mobile Edge Client',
      protocol: 'HTTP/SSE · Wi-Fi',
      status: isIsolated ? 'isolated' : isAlert ? 'alert' : 'normal',
      anomalyScore: isIsolated ? 0 : isAlert ? 0.95 : 0.09,
      reconstructionError: isIsolated ? 0 : isAlert ? 0.81 : 0.058,
      packetRatePps: isIsolated ? 0 : record.packetRatePps,
      bandwidthKbps: isIsolated ? 0 : record.bandwidthKbps,
      baselinePacketRatePps: 46,
      baselineBandwidthKbps: 192,
      cpuPercent: isIsolated ? 4 : isAlert ? 82 : 19,
      memoryMb: 64,
      lastSeen: nowTimeStr(),
      activeEventId: eventId,
      attackPattern: isAlert ? 'Live Edge Anomalous Burst (Zero-Day C2)' : undefined,
      attackPatternAr: isAlert ? 'شذوذ سلوكي حرج من طرفية الحافة الحية' : undefined,
      defaultAttackTitle: 'Live Edge Behavioral Anomaly',
      defaultAttackTitleAr: 'شذوذ سلوكي بطرفية الحافة الحية',
      topologyPos: { x: 400, y: 200 },
      geoCoords: { lat: record.lat, lng: record.lng },
      isLiveEdge: true,
    };

    if (existing) {
      this.devices = this.devices.map((d) => (d.id === liveDevice.id ? liveDevice : d));
    } else {
      this.devices = [liveDevice, ...this.devices];
    }

    let explanation: XaiExplanation | undefined;
    const triggeredAnomaly = Boolean(isAlert && existing?.status !== 'alert');

    if (isAlert) {
      const vector = DYNAMIC_ATTACK_VECTORS[0];
      const latMs = randomSub100Ms(24, 84);
      this.eventVectors.set(eventId, vector);
      explanation = buildExplanation(liveDevice, eventId, true, 0, latMs, vector);
      this.explanations.set(eventId, explanation);

      if (triggeredAnomaly) {
        const topFeatures = explanation.attributions
          .slice(0, 3)
          .map((a) => `${a.code} (${a.weight >= 0 ? '+' : ''}${a.weight.toFixed(2)})`);
        const detectedEntry: AuditLogEntry = {
          id: `log-live-${Date.now()}`,
          timestamp: nowIsoStr(),
          deviceId: liveDevice.id,
          deviceName: liveDevice.name,
          deviceNameAr: liveDevice.nameAr,
          deviceIp: liveDevice.ipAddress,
          action: 'Zero-Day Detected',
          triggerSource: 'ASAE-DNN Detector',
          anomalyScore: liveDevice.anomalyScore,
          xaiLatencyMs: latMs,
          topFeaturesSummary: topFeatures,
          rationale: `Live Edge device ${liveDevice.name} streamed anomalous burst (${record.packetRatePps} pps, accel ${record.accelMagnitude} m/s²). Explained in ${latMs} ms.`,
          rationaleAr: `رصد شذوذ سلوكي حرج من الطرفية الحية «${liveDevice.nameAr}» (${record.packetRatePps} حزمة/ث، تسارع ${record.accelMagnitude} m/s²). تم التحليل خلال ${latMs} مللي ثانية.`,
        };
        this.auditLogs = [detectedEntry, ...this.auditLogs].slice(0, 80);
      }
    } else if (!this.explanations.has(eventId)) {
      explanation = buildExplanation(liveDevice, eventId, false, 0);
      this.explanations.set(eventId, explanation);
    }

    return {
      device: liveDevice,
      devices: this.devices,
      explanation,
      auditLogs: this.auditLogs,
      triggeredAnomaly,
    };
  }

  async fetchTelemetry(deviceId?: string) {
    return this.advanceTick(deviceId);
  }

  async triggerSimulation(targetDeviceId?: string, attackType?: string): Promise<{
    eventId: string;
    affectedDevice: IoTDevice;
    explanation: XaiExplanation;
    affectedVehicle?: ConnectedVehicle;
  }> {
    this.attackRotation += 1;

    const explicitVehicle = targetDeviceId
      ? this.vehicles.find((v) => v.id === targetDeviceId && v.status !== 'isolated')
      : undefined;
    const explicitDevice = targetDeviceId
      ? this.devices.find((d) => d.id === targetDeviceId && d.status !== 'isolated')
      : undefined;

    // Unified randomized pool of all normal stationary IoT devices + connected vehicles
    type SimTarget =
      | { kind: 'device'; item: IoTDevice }
      | { kind: 'vehicle'; item: ConnectedVehicle };

    let chosenTarget: SimTarget | null = null;
    if (explicitVehicle) {
      chosenTarget = { kind: 'vehicle', item: explicitVehicle };
    } else if (explicitDevice) {
      chosenTarget = { kind: 'device', item: explicitDevice };
    } else {
      const unifiedPool: SimTarget[] = [
        ...this.devices.filter((d) => d.status === 'normal').map((item) => ({ kind: 'device' as const, item })),
        ...this.vehicles.filter((v) => v.status === 'normal').map((item) => ({ kind: 'vehicle' as const, item })),
      ];
      const nonRepeated =
        unifiedPool.length > 1 && this.lastSimulatedDeviceId
          ? unifiedPool.filter((t) => t.item.id !== this.lastSimulatedDeviceId)
          : unifiedPool;
      const pool = nonRepeated.length > 0 ? nonRepeated : unifiedPool;
      chosenTarget = pool[Math.floor(Math.random() * pool.length)] ?? {
        kind: 'device',
        item: this.devices[0],
      };
    }

    if (chosenTarget.kind === 'vehicle') {
      const veh = chosenTarget.item;
      const vPool =
        VEHICLE_ATTACK_VECTORS.length > 1 && this.lastVehicleVectorId
          ? VEHICLE_ATTACK_VECTORS.filter((v) => v.id !== this.lastVehicleVectorId)
          : VEHICLE_ATTACK_VECTORS;
      const chosenVector =
        (attackType && VEHICLE_ATTACK_VECTORS.find((v) => v.id === attackType)) ||
        vPool[Math.floor(Math.random() * vPool.length)];

      this.lastSimulatedDeviceId = veh.id;
      this.lastVehicleVectorId = chosenVector.id;

      const updatedVehicle: ConnectedVehicle = {
        ...veh,
        status: 'alert',
        speedKmh: Math.round(veh.baseSpeedKmh * 1.35),
        attackPattern: chosenVector.titleEn,
        attackPatternAr: chosenVector.titleAr,
        lastSeen: nowTimeStr(),
      };
      this.vehicles = this.vehicles.map((v) => (v.id === updatedVehicle.id ? updatedVehicle : v));

      const eventId = `evt-veh-${Date.now().toString().slice(-5)}`;
      const eventLatencyMs = randomSub100Ms(24, 86);
      const vehicleAsDevice: IoTDevice = {
        ...vehicleToIoTDevice(updatedVehicle),
        activeEventId: eventId,
        anomalyScore: chosenVector.anomalyScore,
        reconstructionError: chosenVector.reconstructionError,
        packetRatePps: Math.max(460, Math.round(64 * chosenVector.packetMultiplier)),
        bandwidthKbps: Math.max(3240, Math.round(280 * chosenVector.bandwidthMultiplier)),
        cpuPercent: chosenVector.cpuPercent,
        attackPattern: chosenVector.titleEn,
        attackPatternAr: chosenVector.titleAr,
      };

      this.eventVectors.set(eventId, chosenVector);
      const explanation = buildExplanation(
        vehicleAsDevice,
        eventId,
        true,
        0,
        eventLatencyMs,
        chosenVector
      );
      this.explanations.set(eventId, explanation);

      this.tickCounter += 1;
      this.stream = [
        ...this.stream.slice(1),
        {
          timestamp: nowTimeStr(),
          tick: this.tickCounter,
          packetRatePps: vehicleAsDevice.packetRatePps,
          reconstructionError: vehicleAsDevice.reconstructionError,
          threshold: 0.35,
          byteEntropy: chosenVector.byteEntropy,
          anomalyScore: vehicleAsDevice.anomalyScore,
          xaiLatencyMs: eventLatencyMs,
          activeDeviceId: vehicleAsDevice.id,
          isAttackFrame: true,
        },
      ];

      const topFeatures = explanation.attributions
        .slice(0, 3)
        .map((a) => `${a.code} (${a.weight >= 0 ? '+' : ''}${a.weight.toFixed(2)})`);

      const detectedEntry: AuditLogEntry = {
        id: `log-veh-${Date.now()}-${this.attackRotation}`,
        timestamp: nowIsoStr(),
        deviceId: vehicleAsDevice.id,
        deviceName: vehicleAsDevice.name,
        deviceNameAr: vehicleAsDevice.nameAr,
        deviceIp: vehicleAsDevice.ipAddress,
        action: 'Zero-Day Detected',
        triggerSource: 'ASAE-DNN Detector',
        anomalyScore: vehicleAsDevice.anomalyScore,
        xaiLatencyMs: eventLatencyMs,
        topFeaturesSummary: topFeatures,
        rationale: `${chosenVector.titleEn}. ${chosenVector.buildSummaryEn(vehicleAsDevice)} Explained in ${eventLatencyMs} ms.`,
        rationaleAr: `رصد شذوذ سلوكي حرج للمركبة (${chosenVector.titleAr}). ${chosenVector.buildSummaryAr(vehicleAsDevice)} تم التحليل التفسيري خلال ${eventLatencyMs} مللي ثانية.`,
      };
      this.auditLogs = [detectedEntry, ...this.auditLogs].slice(0, 80);

      return {
        eventId,
        affectedDevice: vehicleAsDevice,
        explanation,
        affectedVehicle: updatedVehicle,
      };
    }

    const candidate = chosenTarget.item;

    const vectorPool =
      DYNAMIC_ATTACK_VECTORS.length > 1 && this.lastAttackVectorId
        ? DYNAMIC_ATTACK_VECTORS.filter((v) => v.id !== this.lastAttackVectorId)
        : DYNAMIC_ATTACK_VECTORS;
    const chosenVector =
      (attackType && DYNAMIC_ATTACK_VECTORS.find((v) => v.id === attackType)) ||
      vectorPool[Math.floor(Math.random() * vectorPool.length)];

    this.lastSimulatedDeviceId = candidate.id;
    this.lastAttackVectorId = chosenVector.id;

    const eventId = `evt-zd-${Date.now().toString().slice(-5)}`;
    const updatedDevice: IoTDevice = {
      ...candidate,
      status: 'alert',
      anomalyScore: chosenVector.anomalyScore,
      reconstructionError: chosenVector.reconstructionError,
      packetRatePps: Math.max(460, Math.round(candidate.packetRatePps * chosenVector.packetMultiplier)),
      bandwidthKbps: Math.max(3240, Math.round(candidate.bandwidthKbps * chosenVector.bandwidthMultiplier)),
      cpuPercent: chosenVector.cpuPercent,
      lastSeen: nowTimeStr(),
      activeEventId: eventId,
      attackPattern: chosenVector.titleEn,
      attackPatternAr: chosenVector.titleAr,
    };

    this.devices = this.devices.map((d) => (d.id === updatedDevice.id ? updatedDevice : d));

    const eventLatencyMs = randomSub100Ms(24, 89);
    this.eventVectors.set(eventId, chosenVector);
    const explanation = buildExplanation(
      updatedDevice,
      eventId,
      true,
      0,
      eventLatencyMs,
      chosenVector
    );
    this.explanations.set(eventId, explanation);

    this.tickCounter += 1;
    this.stream = [
      ...this.stream.slice(1),
      {
        timestamp: nowTimeStr(),
        tick: this.tickCounter,
        packetRatePps: updatedDevice.packetRatePps,
        reconstructionError: updatedDevice.reconstructionError,
        threshold: 0.35,
        byteEntropy: chosenVector.byteEntropy,
        anomalyScore: updatedDevice.anomalyScore,
        xaiLatencyMs: eventLatencyMs,
        activeDeviceId: updatedDevice.id,
        isAttackFrame: true,
      },
    ];

    const topFeatures = explanation.attributions
      .slice(0, 3)
      .map((a) => `${a.code} (${a.weight >= 0 ? '+' : ''}${a.weight.toFixed(2)})`);

    const detectedEntry: AuditLogEntry = {
      id: `log-zd-${Date.now()}-${this.attackRotation}`,
      timestamp: nowIsoStr(),
      deviceId: updatedDevice.id,
      deviceName: updatedDevice.name,
      deviceNameAr: updatedDevice.nameAr,
      deviceIp: updatedDevice.ipAddress,
      action: 'Zero-Day Detected',
      triggerSource: 'ASAE-DNN Detector',
      anomalyScore: updatedDevice.anomalyScore,
      xaiLatencyMs: eventLatencyMs,
      topFeaturesSummary: topFeatures,
      rationale: `${chosenVector.titleEn}. ${chosenVector.buildSummaryEn(updatedDevice)} Explained in ${eventLatencyMs} ms.`,
      rationaleAr: `رصد شذوذ سلوكي حرج (${chosenVector.titleAr}). ${chosenVector.buildSummaryAr(updatedDevice)} تم التحليل التفسيري خلال ${eventLatencyMs} مللي ثانية.`,
    };

    this.auditLogs = [detectedEntry, ...this.auditLogs].slice(0, 80);

    return {
      eventId,
      affectedDevice: updatedDevice,
      explanation,
    };
  }

  async isolateDevice(
    deviceId: string,
    source: 'Manual Operator' | 'Proactive Auto-Response' = 'Manual Operator'
  ) {
    const vehTarget = this.vehicles.find((v) => v.id === deviceId);
    if (vehTarget) {
      const isolationMs = randomSub100Ms(22, 82);
      const isolatedVehicle: ConnectedVehicle = {
        ...vehTarget,
        status: 'isolated',
        speedKmh: 0,
        lastSeen: nowTimeStr(),
      };
      this.vehicles = this.vehicles.map((v) => (v.id === deviceId ? isolatedVehicle : v));
      const isolatedDevice = vehicleToIoTDevice(isolatedVehicle);

      const auditEntry: AuditLogEntry = {
        id: `log-iso-${Date.now()}`,
        timestamp: nowIsoStr(),
        deviceId: isolatedDevice.id,
        deviceName: isolatedDevice.name,
        deviceNameAr: isolatedDevice.nameAr,
        deviceIp: isolatedDevice.ipAddress,
        action: source === 'Proactive Auto-Response' ? 'Auto-Isolated' : 'Device Isolated',
        triggerSource: source,
        anomalyScore: 0.94,
        xaiLatencyMs: isolationMs,
        topFeaturesSummary: ['gnss_drift (+0.38)', 'route_seq_anomaly (+0.34)'],
        rationale: `Vehicle telematics unit isolated in ${isolationMs} ms on ${isolatedDevice.ipAddress} (${isolatedDevice.facilityZone}).`,
        rationaleAr: `احتواء فوري وعزل وحدة اتصال المركبة خلال ${isolationMs} مللي ثانية على ${isolatedDevice.ipAddress} (${isolatedDevice.facilityZoneAr}) لإيقاف التهديد.`,
      };
      this.auditLogs = [auditEntry, ...this.auditLogs].slice(0, 80);

      return {
        device: isolatedDevice,
        auditEntry,
        elapsedMs: isolationMs,
      };
    }

    const target = this.devices.find((d) => d.id === deviceId);
    if (!target) {
      throw new Error(`Device ${deviceId} not found`);
    }

    const explanation = target.activeEventId
      ? this.explanations.get(target.activeEventId)
      : undefined;

    const topFeatures = explanation
      ? explanation.attributions
          .slice(0, 3)
          .map((a) => `${a.code} (${a.weight >= 0 ? '+' : ''}${a.weight.toFixed(2)})`)
      : ['flow_iat_std (+0.31)', 'payload_entropy (+0.28)'];

    const isolatedDevice: IoTDevice = {
      ...target,
      status: 'isolated',
      packetRatePps: 0,
      bandwidthKbps: 0,
      reconstructionError: 0,
      anomalyScore: 0,
      cpuPercent: 4,
      lastSeen: nowTimeStr(),
    };

    this.devices = this.devices.map((d) => (d.id === deviceId ? isolatedDevice : d));

    const isolationMs = randomSub100Ms(22, 84);

    this.tickCounter += 1;
    this.stream = [
      ...this.stream.slice(1),
      {
        timestamp: nowTimeStr(),
        tick: this.tickCounter,
        packetRatePps: 0,
        reconstructionError: 0,
        threshold: 0.35,
        byteEntropy: 0,
        anomalyScore: 0,
        xaiLatencyMs: isolationMs,
        activeDeviceId: isolatedDevice.id,
        isAttackFrame: false,
      },
    ];

    const auditEntry: AuditLogEntry = {
      id: `log-iso-${Date.now()}`,
      timestamp: nowIsoStr(),
      deviceId: isolatedDevice.id,
      deviceName: isolatedDevice.name,
      deviceNameAr: isolatedDevice.nameAr,
      deviceIp: isolatedDevice.ipAddress,
      action: source === 'Proactive Auto-Response' ? 'Auto-Isolated' : 'Device Isolated',
      triggerSource: source,
      anomalyScore: target.anomalyScore,
      xaiLatencyMs: isolationMs,
      topFeaturesSummary: topFeatures,
      rationale: `Threat stopped and isolated in ${isolationMs} ms on ${isolatedDevice.ipAddress} (${isolatedDevice.facilityZone}). Top drivers: ${topFeatures.join(', ')}.`,
      rationaleAr: `احتواء فوري وعزل استباقي للطرفية المصابة خلال ${isolationMs} مللي ثانية على ${isolatedDevice.ipAddress} (${isolatedDevice.facilityZoneAr}) لقطع مسار الامتداد الجانبي.`,
    };

    this.auditLogs = [auditEntry, ...this.auditLogs].slice(0, 80);

    return {
      device: isolatedDevice,
      auditEntry,
      elapsedMs: isolationMs,
    };
  }

  async restoreDevice(deviceId: string) {
    const vehTarget = this.vehicles.find((v) => v.id === deviceId);
    if (vehTarget) {
      const restoreMs = randomSub100Ms(22, 78);
      const restoredVeh: ConnectedVehicle = {
        ...vehTarget,
        status: 'normal',
        speedKmh: vehTarget.baseSpeedKmh,
        attackPattern: undefined,
        attackPatternAr: undefined,
        lastSeen: nowTimeStr(),
      };
      this.vehicles = this.vehicles.map((v) => (v.id === deviceId ? restoredVeh : v));
      const evtId = `evt-base-${restoredVeh.id}-${Date.now().toString().slice(-4)}`;
      const restoredDev = { ...vehicleToIoTDevice(restoredVeh), activeEventId: evtId };
      this.explanations.set(evtId, buildExplanation(restoredDev, evtId, false, 0));

      const auditEntry: AuditLogEntry = {
        id: `log-res-${Date.now()}-${this.tickCounter}`,
        timestamp: nowIsoStr(),
        deviceId: restoredDev.id,
        deviceName: restoredDev.name,
        deviceNameAr: restoredDev.nameAr,
        deviceIp: restoredDev.ipAddress,
        action: 'Device Restored',
        triggerSource: 'Manual Operator',
        anomalyScore: restoredDev.anomalyScore,
        xaiLatencyMs: restoreMs,
        topFeaturesSummary: ['gnss_integrity (-0.04)', 'route_seq_ok (-0.03)'],
        rationale: `Vehicle telematics path restored in ${restoreMs} ms for ${restoredDev.ipAddress}.`,
        rationaleAr: `تم تحييد التهديد واستعادة اتصال المركبة الآمن (${restoredDev.ipAddress}) خلال ${restoreMs} مللي ثانية ومواصلة تسلسل المسار.`,
      };
      this.auditLogs = [auditEntry, ...this.auditLogs].slice(0, 80);

      return {
        device: restoredDev,
        auditEntry,
        elapsedMs: restoreMs,
      };
    }

    const target = this.devices.find((d) => d.id === deviceId);
    if (!target) {
      throw new Error(`Device ${deviceId} not found`);
    }

    const evtId = `evt-base-${target.id}-${Date.now().toString().slice(-4)}`;
    const restored: IoTDevice = {
      ...target,
      status: 'normal',
      anomalyScore: 0.11,
      reconstructionError: 0.068,
      packetRatePps: target.baselinePacketRatePps || 48,
      bandwidthKbps: target.baselineBandwidthKbps || 185,
      cpuPercent: 18,
      lastSeen: nowTimeStr(),
      activeEventId: evtId,
      attackPattern: undefined,
      attackPatternAr: undefined,
    };

    this.devices = this.devices.map((d) => (d.id === deviceId ? restored : d));
    this.explanations.set(evtId, buildExplanation(restored, evtId, false, 0));

    const restoreMs = randomSub100Ms(22, 79);

    this.tickCounter += 1;
    this.stream = [
      ...this.stream.slice(1),
      {
        timestamp: nowTimeStr(),
        tick: this.tickCounter,
        packetRatePps: restored.packetRatePps,
        reconstructionError: restored.reconstructionError,
        threshold: 0.35,
        byteEntropy: 3.82,
        anomalyScore: restored.anomalyScore,
        xaiLatencyMs: restoreMs,
        activeDeviceId: restored.id,
        isAttackFrame: false,
      },
    ];

    const auditEntry: AuditLogEntry = {
      id: `log-res-${Date.now()}-${this.tickCounter}`,
      timestamp: nowIsoStr(),
      deviceId: restored.id,
      deviceName: restored.name,
      deviceNameAr: restored.nameAr,
      deviceIp: restored.ipAddress,
      action: 'Device Restored',
      triggerSource: 'Manual Operator',
      anomalyScore: restored.anomalyScore,
      xaiLatencyMs: restoreMs,
      topFeaturesSummary: ['flow_iat_std (-0.04)', 'syn_ack_ratio (-0.03)'],
      rationale: `Normal path restored in ${restoreMs} ms for ${restored.ipAddress} after activity returned safely to normal.`,
      rationaleAr: `تم تحييد التهديد واستعادة التشغيل الآمن للطرفية ${restored.ipAddress} خلال ${restoreMs} مللي ثانية ومطابقة خط الأساس.`,
    };

    this.auditLogs = [auditEntry, ...this.auditLogs].slice(0, 80);

    return {
      device: restored,
      auditEntry,
      elapsedMs: restoreMs,
    };
  }

  async getXaiExplanation(eventId: string, noiseEpsilon = 0): Promise<XaiExplanation> {
    const existing = this.explanations.get(eventId);
    if (!existing) {
      const fallbackDev = this.devices[0];
      return buildExplanation(fallbackDev, eventId, false, noiseEpsilon);
    }

    if (noiseEpsilon <= 0) {
      return existing;
    }

    const matchedVeh = this.vehicles.find((v) => v.id === existing.deviceId);
    const device =
      this.devices.find((d) => d.id === existing.deviceId) ||
      (matchedVeh ? vehicleToIoTDevice(matchedVeh) : this.devices[0]);
    const isAttack = existing.decision === 'Zero-Day Intrusion';
    const vector = this.eventVectors.get(eventId);
    return buildExplanation(device, eventId, isAttack, noiseEpsilon, existing.latencyMs, vector);
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    return this.auditLogs;
  }

  async resetEnvironment(): Promise<{
    devices: IoTDevice[];
    vehicles: ConnectedVehicle[];
    stream: TelemetryPoint[];
    auditLogs: AuditLogEntry[];
  }> {
    this.devices = createInitialDevices();
    this.vehicles = createInitialVehicles();
    this.stream = buildNormalStream(this.devices);
    this.explanations.clear();
    this.eventVectors.clear();
    for (const dev of this.devices) {
      const evtId = `evt-base-${dev.id}`;
      dev.activeEventId = evtId;
      this.explanations.set(evtId, buildExplanation(dev, evtId, false, 0));
    }
    for (const veh of this.vehicles) {
      const evtId = `evt-base-${veh.id}`;
      this.explanations.set(evtId, buildExplanation(vehicleToIoTDevice(veh), evtId, false, 0));
    }
    this.auditLogs = [
      {
        id: `log-rst-${Date.now()}`,
        timestamp: nowIsoStr(),
        deviceId: 'dev-gw-riyadh',
        deviceName: 'All 24 Riyadh City IoT Monitoring Sites & Fleet Vehicles',
        deviceNameAr: 'جميع أجهزة ومواقع الرياض الـ 24 وأساطيل المركبات',
        deviceIp: '10.11.0.0/16 · 10.88.0.0/16',
        action: 'Environment Reset',
        triggerSource: 'Manual Operator',
        anomalyScore: 0.12,
        xaiLatencyMs: 88,
        topFeaturesSummary: ['20 ASAE+L1 features calibrated'],
        rationale:
          'Cleared active alerts and restored all 24 Riyadh corridors, corporate, healthcare, Metro, KAFD, gate sites, and fleet vehicles to normal monitoring.',
        rationaleAr: 'تمت تصفية جميع الإنذارات واستعادة التشغيل الآمن لجميع المواقع والطرفيات الـ 24 وأساطيل المركبات في الرياض.',
      },
      ...this.auditLogs,
    ];
    return {
      devices: this.devices,
      vehicles: this.vehicles,
      stream: this.stream,
      auditLogs: this.auditLogs,
    };
  }

  async applyScenario(scenario: ScenarioMode): Promise<{
    devices: IoTDevice[];
    stream: TelemetryPoint[];
    selectedDeviceId: string;
    activeEventId: string;
    auditLogs: AuditLogEntry[];
  }> {
    await this.resetEnvironment();
    if (scenario === 'normal') {
      return {
        devices: this.devices,
        stream: this.stream,
        selectedDeviceId: this.devices[0].id,
        activeEventId: this.devices[0].activeEventId!,
        auditLogs: this.auditLogs,
      };
    }

    const sim = await this.triggerSimulation();
    if (scenario === 'zero-day-attack') {
      return {
        devices: this.devices,
        stream: this.stream,
        selectedDeviceId: sim.affectedDevice.id,
        activeEventId: sim.eventId,
        auditLogs: this.auditLogs,
      };
    }

    await this.isolateDevice(sim.affectedDevice.id, 'Proactive Auto-Response');
    return {
      devices: this.devices,
      stream: this.stream,
      selectedDeviceId: sim.affectedDevice.id,
      activeEventId: sim.eventId,
      auditLogs: this.auditLogs,
    };
  }

  async getBenchmarks(hardware: EdgeHardwareProfile): Promise<BenchmarkDataset> {
    const profileMap: Record<
      EdgeHardwareProfile,
      {
        specsEn: string;
        specsAr: string;
        baseRange: string;
        baseMs: number;
        quantMs: number;
        deltaPct: string;
        modelMem: string;
        stages: [number, number, number, number];
        baseStages: [number, number, number, number];
      }
    > = {
      'raspberry-pi-4b': {
        specsEn: 'Raspberry Pi 4B · Quad-core Cortex-A72 @ 1.5 GHz · 4 GB LPDDR4 · TFLite INT8 Runtime',
        specsAr: 'Raspberry Pi 4B · معالج رباعي Cortex-A72 · ذاكرة 4 GB · بيئة TFLite INT8',
        baseRange: '196 ms (170–223 ms)',
        baseMs: 196,
        quantMs: 88,
        deltaPct: '55.1%',
        modelMem: '3.85 MB (INT8)',
        baseStages: [14, 34, 112, 36],
        stages: [9, 12, 49, 18],
      },
      'jetson-nano': {
        specsEn: 'NVIDIA Jetson Nano · Quad-core Cortex-A57 + 128-core Maxwell · 4 GB · TensorRT INT8',
        specsAr: 'NVIDIA Jetson Nano · معالج Cortex-A57 + 128 نواة Maxwell · بيئة TensorRT INT8',
        baseRange: '174 ms (155–198 ms)',
        baseMs: 174,
        quantMs: 74,
        deltaPct: '57.5%',
        modelMem: '3.85 MB (INT8)',
        baseStages: [11, 26, 104, 33],
        stages: [7, 9, 43, 15],
      },
      'siemens-iot2050': {
        specsEn: 'Siemens SIMATIC IOT2050 (Industrial) · Dual/Quad ARM Cortex-A53 TI AM6548 · 2 GB · ONNX INT8',
        specsAr: 'Siemens SIMATIC IOT2050 (صناعي) · معالج ARM Cortex-A53 · ذاكرة 2 GB · بيئة ONNX INT8',
        baseRange: '208 ms (184–235 ms)',
        baseMs: 208,
        quantMs: 91,
        deltaPct: '56.3%',
        modelMem: '3.85 MB (INT8)',
        baseStages: [15, 38, 117, 38],
        stages: [10, 13, 50, 18],
      },
      'cisco-ie3300': {
        specsEn: 'Cisco IE-3300 Edge Gateway · Industrial DIN-Rail Switch IOx · 4 GB · TFLite INT8',
        specsAr: 'Cisco IE-3300 Edge Gateway · بوابة صناعية IOx · ذاكرة 4 GB · بيئة TFLite INT8',
        baseRange: '188 ms (166–210 ms)',
        baseMs: 188,
        quantMs: 82,
        deltaPct: '56.4%',
        modelMem: '3.85 MB (INT8)',
        baseStages: [13, 31, 109, 35],
        stages: [8, 11, 46, 17],
      },
      'esp32-s3': {
        specsEn: 'ESP32-S3 Ultra-Low Power MCU · Dual-core Xtensa LX7 @ 240 MHz + AI Vector · 8 MB PSRAM · TFLite Micro',
        specsAr: 'ESP32-S3 Ultra-Low Power MCU · معالج LX7 ثنائي النواة · 8 MB PSRAM · بيئة TFLite Micro INT8',
        baseRange: '242 ms (215–268 ms)',
        baseMs: 242,
        quantMs: 96,
        deltaPct: '60.3%',
        modelMem: '3.85 MB (INT8)',
        baseStages: [18, 44, 136, 44],
        stages: [11, 14, 52, 19],
      },
    };

    const p = profileMap[hardware] ?? profileMap['raspberry-pi-4b'];

    return {
      hardwareProfile: hardware,
      hardwareSpecs: p.specsEn,
      hardwareSpecsAr: p.specsAr,
      rawFeatureCount: 43,
      selectedFeatureCount: 20,
      metrics: [
        {
          id: 'xai-latency',
          label: 'Explanation Speed (XAI / LIME)',
          labelAr: 'سرعة التوضيح (تفسير سبب التنبيه)',
          baselineValue: p.baseRange,
          baselineNumeric: p.baseMs,
          quantizedValue: `${p.quantMs} ms`,
          quantizedNumeric: p.quantMs,
          unit: 'ms',
          deltaSummary: `${p.deltaPct} faster (<100 ms target met)`,
          deltaSummaryAr: `أسرع بـ ${p.deltaPct} (تحت حد 100 مللي ثانية)`,
          targetNote: '< 100 ms real-time edge threshold',
          targetNoteAr: 'تحت حد 100 مللي ثانية للاستجابة الفورية',
          higherIsBetter: false,
        },
        {
          id: 'model-size',
          label: 'Model Memory Footprint (ASAE-DNN + LIME)',
          labelAr: 'حجم النموذج في الذاكرة بعد الضغط',
          baselineValue: '14.80 MB (FP32)',
          baselineNumeric: 14.8,
          quantizedValue: p.modelMem,
          quantizedNumeric: 3.85,
          unit: 'MB',
          deltaSummary: '74.0% smaller model size',
          deltaSummaryAr: 'حجم أصغر بنسبة 74.0%',
          targetNote: 'Fits comfortably inside edge memory',
          targetNoteAr: 'يناسب ذاكرة أجهزة الحافة المحدودة',
          higherIsBetter: false,
        },
        {
          id: 'zero-day-recall',
          label: 'Detection Recall (Unfamiliar Zero-Day Threats)',
          labelAr: 'دقة رصد التهديدات الجديدة غير المعروفة',
          baselineValue: '97.55%',
          baselineNumeric: 97.55,
          quantizedValue: '97.35%',
          quantizedNumeric: 97.35,
          unit: '%',
          deltaSummary: '-0.20% calibration trade-off (QAT)',
          deltaSummaryAr: 'فارق 0.20% فقط بعد معايرة الضغط',
          targetNote: 'Detects unseen threats without prior attack labels',
          targetNoteAr: 'يرصد التهديدات الجديدة دون الحاجة لأمثلة هجوم مسبقة',
          higherIsBetter: true,
        },
        {
          id: 'faithfulness',
          label: 'Explanation Accuracy (Insertion/Deletion AUC)',
          labelAr: 'دقة وموثوقية التفسير',
          baselineValue: '93.1%',
          baselineNumeric: 93.1,
          quantizedValue: '92.0%',
          quantizedNumeric: 92.0,
          unit: '%',
          deltaSummary: '-1.1% minor variance after compression',
          deltaSummaryAr: 'فارق طفيف 1.1% فقط بعد تسريع النموذج',
          targetNote: 'Insertion/Deletion AUC fidelity benchmark',
          targetNoteAr: 'مؤشر موثوقية أسباب التنبيه المستخرجة',
          higherIsBetter: true,
        },
      ],
      perStageLatency: [
        {
          stage: '20-Feature Extraction & Scaling',
          stageAr: 'استخراج وتحجيم الـ 20 ميزة',
          baselineMs: p.baseStages[0],
          quantizedMs: p.stages[0],
        },
        {
          stage: 'ASAE-DNN One-Class Inference',
          stageAr: 'استدلال كاشف ASAE-DNN',
          baselineMs: p.baseStages[1],
          quantizedMs: p.stages[1],
        },
        {
          stage: 'LIME Neighborhood Sampling (N=300)',
          stageAr: 'توليد عينات جوار LIME (300 عينة)',
          baselineMs: p.baseStages[2],
          quantizedMs: p.stages[2],
        },
        {
          stage: 'Sparse Ridge Surrogate Fit',
          stageAr: 'مواءمة المفسّر الخطي المكمّم',
          baselineMs: p.baseStages[3],
          quantizedMs: p.stages[3],
        },
      ],
      featureReductionStages: [
        {
          stage: 'Raw Flow Capture (PCAP / CICFlow)',
          stageAr: 'التقاط التدفق الخام الكامل',
          featureCount: 43,
          memoryKb: 68.8,
          description: 'Full 43-dimensional IoT packet & flow statistics per sliding window',
          descriptionAr: 'كامل الإحصائيات الـ 43 لحزم الشبكة لكل نافذة زمنية',
        },
        {
          stage: 'ASAE Encoder Bottleneck',
          stageAr: 'عنق زجاجة المشفر المتنافس (ASAE)',
          featureCount: 28,
          memoryKb: 44.8,
          description: 'Adversarial Sparse Autoencoder prunes collinear timing & flag noise',
          descriptionAr: 'يزيل الميزات المكررة والضوضاء غير المؤثرة',
        },
        {
          stage: 'L1 Regularization + INT8 Quantized',
          stageAr: 'انتقاء L1 + التكميم 8-بت',
          featureCount: 20,
          memoryKb: 8.0,
          description: 'Final 20 sparse features quantized to 8-bit fixed-point vectors',
          descriptionAr: 'الـ 20 ميزة النهائية مضغوطة في متجهات 8-بت خفيفة',
        },
      ],
    };
  }
}

export class HttpEdgeIdsService implements EdgeIdsService {
  private config: EdgeAdapterConfig;
  private fallback = new MockEdgeIdsService();

  constructor(config: EdgeAdapterConfig) {
    this.config = config;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const base = (this.config.endpointUrl || '').trim().replace(/\/+$/, '');
    if (!base || !/^https?:\/\//i.test(base)) {
      throw new Error('No external API URL configured');
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.config.apiKeyHeader) {
      headers['Authorization'] = `Bearer ${this.config.apiKeyHeader}`;
    }
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2200);
    try {
      const res = await fetch(`${base}${path}`, {
        ...init,
        signal: controller.signal,
        headers: { ...headers, ...(init?.headers as Record<string, string>) },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as T;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async fetchTelemetry(deviceId?: string) {
    const qs = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : '';
    return this.request<{ devices: IoTDevice[]; stream: TelemetryPoint[] }>(`/api/telemetry${qs}`);
  }

  async triggerSimulation(targetDeviceId?: string, attackType?: string) {
    return this.request<{
      eventId: string;
      affectedDevice: IoTDevice;
      explanation: XaiExplanation;
    }>('/api/simulate', {
      method: 'POST',
      body: JSON.stringify({ target_device_id: targetDeviceId, attack_type: attackType }),
    });
  }

  async isolateDevice(
    deviceId: string,
    source: 'Manual Operator' | 'Proactive Auto-Response' = 'Manual Operator'
  ) {
    return this.request<{ device: IoTDevice; auditEntry: AuditLogEntry; elapsedMs?: number }>(
      `/api/devices/${encodeURIComponent(deviceId)}/isolate`,
      {
        method: 'POST',
        body: JSON.stringify({ source }),
      }
    );
  }

  async restoreDevice(deviceId: string) {
    return this.request<{ device: IoTDevice; auditEntry: AuditLogEntry; elapsedMs?: number }>(
      `/api/devices/${encodeURIComponent(deviceId)}/restore`,
      { method: 'POST' }
    );
  }

  async getXaiExplanation(eventId: string, noiseEpsilon = 0) {
    return this.request<XaiExplanation>(
      `/api/xai/${encodeURIComponent(eventId)}?noise_epsilon=${noiseEpsilon}`
    );
  }

  async getAuditLogs() {
    return this.request<AuditLogEntry[]>('/api/audit-logs');
  }

  async getBenchmarks(hardware: EdgeHardwareProfile) {
    try {
      return await this.request<BenchmarkDataset>(`/api/benchmarks?hardware=${hardware}`);
    } catch {
      return this.fallback.getBenchmarks(hardware);
    }
  }
}

export const mockEdgeService = new MockEdgeIdsService();
