import { EnterpriseId } from '../types/ids';
import { ExplainabilityGuideContent } from '../components/ExplainabilityBulbPopover';

export const ARCHITECTURE_TECH_GUIDES: Record<
  'asae-ocdnn' | 'optimized-lime' | 'int8-distillation' | 'conditional-xai',
  ExplainabilityGuideContent
> = {
  'asae-ocdnn': {
    titleAr: 'ASAE + One-Class DNN',
    titleEn: 'ASAE + One-Class DNN',
    badgeAr: 'محرك الكشف الاستباقي بدون توقيع مسبق',
    badgeEn: 'Zero-Day Behavioral Anomaly Engine',
    whatIsItAr:
      'شبكة ترميز ذاتي متفرقة غير متماثلة (ASAE) مدمجة مع شبكة عصبية أحادية الفئة تتعلم البصمة التشغيلية السليمة فقط لكل طرفية إنترنت أشياء.',
    whatIsItEn:
      'An Asymmetric Sparse Autoencoder paired with a One-Class Deep Neural Network trained exclusively on verified benign device behavior.',
    technicalActionAr:
      'تضغط أبعاد 20 ميزة شبكية لحظياً ثم تعيد بناءها؛ وعند وقوع هجوم يوم-صفر يرتفع خطأ إعادة البناء MSE ويتجاوز عتبة الحافة 0.35.',
    technicalActionEn:
      'Compresses and reconstructs 20 live traffic features; novel zero-day attacks fail accurate reconstruction and spike MSE above the 0.35 threshold.',
    whyThisVsLegacyAr:
      'أنظمة IDS التقليدية (مثل قواعد Snort/Suricata أو التواقيع) تفشل أمام الهجمات الجديدة غير المسجلة، بينما يكتشفها النموذج الأحادي بمجرد انحراف السلوك.',
    whyThisVsLegacyEn:
      'Signature-based IDS tools miss unseen exploits; One-Class modeling detects unknown threats purely from behavioral drift without attack signatures.',
    howToReadAr:
      'إذا بقي مؤشر MSE < 0.35 فالسلوك مطابق لبصمة الجهاز الآمنة؛ وإذا تجاوز العتبة يُعلن فوراً عن تهديد Zero-Day ويبدأ التفسير والعزل.',
    howToReadEn:
      'MSE below 0.35 indicates baseline compliance; crossing 0.35 immediately raises a Zero-Day alert and dispatches XAI isolation.',
  },
  'optimized-lime': {
    titleAr: 'مفسّر LIME المحسّن (بدل SHAP)',
    titleEn: 'Optimized LIME (vs. SHAP)',
    badgeAr: 'تفسير محلي خفيف في أقل من 100 مللي ثانية',
    badgeEn: 'Sub-100ms Local Feature Attribution',
    whatIsItAr:
      'نموذج تفسير خطي محلي تقريبي مُعاير للعمل على بيانات تدفق الشبكة، يكشف الأسباب الرقمية الدقيقة التي قادت لقرار الإنذار.',
    whatIsItEn:
      'A hardware-tuned Local Interpretable Model-agnostic Explainer extracting the exact traffic features driving an anomaly verdict.',
    technicalActionAr:
      'يولّد عينات اضطراب محلية محدودة حول الحدث المشبوه ويزن مساهمة كل ميزة (مثل sttl و sbytes ومعدل الحزم) لتحديد السبب الجذري.',
    technicalActionEn:
      'Applies bounded local perturbations around the flagged flow and fits a sparse linear surrogate weighting sttl, sbytes, and packet rate.',
    whyThisVsLegacyAr:
      'خوارزمية SHAP الكلاسيكية تتطلب آلاف التوليفات وتستغرق ثواني طويلة على بوابات الحافة، بينما يحقق LIME المحسّن دقة أمان 92% بأقل من 100 مللي ثانية.',
    whyThisVsLegacyEn:
      'Exact KernelSHAP explodes computationally on embedded CPUs; tuned LIME delivers 92% faithfulness AUC in under 100 ms.',
    howToReadAr:
      'الأشرطة الحمراء والأرقام الموجبة (+weight) تمثل المؤشرات المسببة للاشتباه مباشرة، مما يمنح محلل SOC دليلاً جنائياً قابلاً للتدقيق قبل العزل.',
    howToReadEn:
      'Crimson bars with positive weights identify exact intrusion drivers, giving SOC operators auditable forensic evidence.',
  },
  'int8-distillation': {
    titleAr: 'تكميم INT8 + تقطير المعرفة',
    titleEn: 'INT8 Quantization + Knowledge Distillation',
    badgeAr: 'ضغط النموذج بنسبة 74% للتشغيل على الحافة',
    badgeEn: '74% Footprint Reduction for Edge Gateways',
    whatIsItAr:
      'تقنية ضغط مزدوجة تنقل معرفة نموذج المعلم السحابي الكامل إلى نموذج طالب خفيف مكمّم بأرقام صحيحة 8-بت داخل الطرفية.',
    whatIsItEn:
      'Dual-stage compression transferring dark knowledge from a full FP32 teacher model into an integer INT8 student model on-device.',
    technicalActionAr:
      'تستبدل حسابات الفاصلة العائمة 32-بت المكلفة بعمليات ضرب صحيحة 8-بت مع معايرة حدود التفعيل للحفاظ على استرجاع 95.8%.',
    technicalActionEn:
      'Replaces heavy 32-bit floating-point tensor ops with calibrated 8-bit integer arithmetic while preserving 95.8% zero-day recall.',
    whyThisVsLegacyAr:
      'النماذج العميقة غير المضغوطة تستهلك ذاكرة ضخمة وتجبر الشبكة على إرسال بيانات حساسة للسحابة، أما INT8 فيعالجها محلياً بخصوصية وسيادة كاملة.',
    whyThisVsLegacyEn:
      'Uncompressed FP32 models exhaust gateway RAM or force cloud round-trips; INT8 runs Sovereignly on-premise with minimal memory.',
    howToReadAr:
      'تضمن أن الطرفيات الصناعية (Raspberry Pi و Siemens IOT2050 و ESP32-S3) تفحص الحزم آنياً دون تأخير أو اختناق بالمعالج.',
    howToReadEn:
      'Ensures industrial gateways inspect telemetry locally in real time without CPU starvation or cloud bandwidth overhead.',
  },
  'conditional-xai': {
    titleAr: 'التفعيل الشرطي للتفسير (Conditional XAI)',
    titleEn: 'Conditional XAI Triggering',
    badgeAr: 'استجابة وعزل خلال < 100 مللي ثانية',
    badgeEn: 'Event-Driven <100ms Containment',
    whatIsItAr:
      'بوابة قرار ذكية تفصل بين مسار المراقبة المستمر الخفيف ومسار التحليل الجنائي العميق (XAI)، بحيث لا يعمل التفسير إلا لحظة الخطر.',
    whatIsItEn:
      'A gated execution pipeline that separates lightweight continuous detection from on-demand XAI forensic attribution.',
    technicalActionAr:
      'في الوضع الطبيعي يكتفي النظام بفحص ASAE الخفيف؛ وعند تخطي العتبة يُستدعى مفسّر LIME وتُطبّق قاعدة عزل VLAN فوراً.',
    technicalActionEn:
      'Runs only fast ASAE scoring during safe traffic; once anomaly score crosses threshold, it triggers LIME + VLAN quarantine atomically.',
    whyThisVsLegacyAr:
      'تشغيل التفسير مع كل حزمة طبيعية يهدر 85% من طاقة المعالج والبطارية، بينما التفعيل الشرطي يحفظ كفاءة الحافة ويُسرّع احتواء التهديد.',
    whyThisVsLegacyEn:
      'Explaining every benign packet wastes ~85% of edge CPU cycles; conditional gating maximizes throughput and sub-100ms containment.',
    howToReadAr:
      'راقب عداد زمن الاستجابة الفوري: في الوضع الآمن يظل استهلاك المفسّر صفراً، وعند الهجوم يكتمل الكشف والتفسير والعزل تحت 100 ms.',
    howToReadEn:
      'XAI overhead stays at 0 ms during normal state and completes full explainable containment in under 100 ms upon intrusion.',
  },
};

export const SECTOR_SECURITY_GUIDES: Record<EnterpriseId, ExplainabilityGuideContent> = {
  kafd: {
    titleAr: 'المنطقة المالية — كافد (KAFD)',
    titleEn: 'King Abdullah Financial District (KAFD)',
    badgeAr: 'قطاع مالي وبنية ذكية حساسة',
    badgeEn: 'Critical Financial Smart-Building Zone',
    whatIsItAr:
      'منظومة تحكم المباني الذكية في مركز الملك عبدالله المالي وتشمل بوابات الدخول الأمنية، التكييف المركزي، وعدادات الطاقة.',
    whatIsItEn:
      'Smart-building telemetry across KAFD financial towers covering biometric gates, central HVAC controllers, and power metering.',
    technicalActionAr:
      'يراقب مُرقاب حزم BACnet و MQTT الصادرة عن المتحكمات لضمان عدم فتح مسارات تحكم خارجية أو حقن أوامر تعديل بيئية.',
    technicalActionEn:
      'Inspects BACnet and MQTT telemetry flows to block unauthorized command injection or lateral pivot into corporate VLANs.',
    whyThisVsLegacyAr:
      'عطل بسيط أو اختراق غير مرصود عبر متعهد تكييف في مبنى مالي قد يتحول إلى نقطة قفز للشبكات البنكية المعزولة.',
    whyThisVsLegacyEn:
      'Legacy perimeter firewalls rarely inspect internal OT/BMS protocols, leaving smart building sensors exposed as pivot points.',
    howToReadAr:
      'اللون الزمردي يعني استقرار البوابات والأنظمة، وأي وميض قرمزي يستعرض فوراً الجهاز المخترق ويعزله عن بقية الأبراج.',
    howToReadEn:
      'Emerald signifies compliant BMS links; crimson immediately pinpoints and isolates the anomalous tower controller.',
  },
  'abu-bakr': {
    titleAr: 'محور طريق أبو بكر الصديق الذكي',
    titleEn: 'Abu Bakr Al Siddiq Corridor',
    badgeAr: 'أمن الطرق والمراقبة المرورية',
    badgeEn: 'Intelligent Traffic & Road Corridor',
    whatIsItAr:
      'شبكة الكاميرات الذكية وحساسات التدفق المروري وإشارات المرور التكيفية على امتداد محور طريق أبو بكر الصديق.',
    whatIsItEn:
      'Roadside edge network of AI traffic cameras, inductive loop flow sensors, and adaptive intersection controllers.',
    technicalActionAr:
      'يكتشف ارتفاع معدل الحزم المفاجئ (مثل بوت نت Mirai أو إغراق RTSP) ويعزل الكاميرا المصابة قبل تعطيل منظومة الإشارات.',
    technicalActionEn:
      'Flags sudden RTSP flooding, credential brute-forcing, or botnet recruitment on roadside cameras within milliseconds.',
    whyThisVsLegacyAr:
      'الكاميرات الميدانية عرضة للتلاعب الفيزيائي أو استغلال كلمات المرور الافتراضية دون أن تلاحظ أنظمة المركز السحابي ذلك بالوقت الحقيقي.',
    whyThisVsLegacyEn:
      'Field cameras are exposed physically and over wireless uplinks where delayed cloud polling risks corridor-wide congestion.',
    howToReadAr:
      'تحقق من معدل الحزم (pps) في البطاقة التكتيكية؛ تجاوز 500 pps يطلق تنبيه شذوذ وعزل تلقائي لرابط الكاميرا.',
    howToReadEn:
      'Watch packet-per-second telemetry; sudden spikes above baseline trigger sub-100ms uplink isolation.',
  },
  metro: {
    titleAr: 'شبكة قطار الرياض (المسارات الـ 6)',
    titleEn: 'Riyadh Metro 6-Line Network',
    badgeAr: 'نقل عام حيوي (88 محطة)',
    badgeEn: 'Mass Transit Rail & Gate Telemetry',
    whatIsItAr:
      'بوابات التذاكر الإلكترونية وحساسات الأرصفة وأنظمة الإشارات عبر محطات القطار الرئيسية مثل العليا والحمراء وقصر الحكم.',
    whatIsItEn:
      'Automated fare gates, platform safety sensors, and station edge nodes spanning all 6 Riyadh Metro corridors.',
    technicalActionAr:
      'يفحص سلوك تدفق الشبكة بين بوابات التذاكر وخوادم المحطة لمنع حقن أوامر التعطيل أو محاولات مسح الشبكة التشغيلية.',
    technicalActionEn:
      'Monitors station gate-to-gateway traffic patterns for anomalous port scanning or unauthorized telemetry tunneling.',
    whyThisVsLegacyAr:
      'كثافة المحطات (88 محطة) تتطلب كشفاً موزعاً على الحافة يوقف الشذوذ في محطة واحدة دون التأثير على تشغيل بقية المسارات.',
    whyThisVsLegacyEn:
      'Centralized cloud-only SIEM alerts arrive too late during transit hours; edge isolation contains faults to a single gate.',
    howToReadAr:
      'يمكنك تفعيل طبقة «مسارات قطار الرياض» في الخريطة لمطابقة حالة كل بوابة محطة مع مسارات الشبكة الستة.',
    howToReadEn:
      'Toggle the Riyadh Metro Routes layer on the tactical map to correlate station gate health across all 6 corridors.',
  },
  sabic: {
    titleAr: 'قطاع سابك الصناعي · قرطبة',
    titleEn: 'SABIC Industrial Telemetry · Qurtubah',
    badgeAr: 'أمن تقنيات التشغيل الصناعي OT/ICS',
    badgeEn: 'Industrial OT / SCADA Telemetry Shield',
    whatIsItAr:
      'بوابات القياس والتحكم الصناعي ومستشعرات الضغط والسلامة بمقر سابك في حي قرطبة.',
    whatIsItEn:
      'Industrial telemetry gateways and safety/pressure sensor networks protecting SABIC Qurtubah operational assets.',
    technicalActionAr:
      'يرصد تغيرات قيم TTL وتشويه حزم بروتوكولات التحكم (Modbus/OPC-UA) لمنع أي أوامر تغيير ضغط أو تحايل على المسار.',
    technicalActionEn:
      'Tracks TTL shifts and payload entropy anomalies on industrial links to intercept covert OT spoofing.',
    whyThisVsLegacyAr:
      'الأجهزة الصناعية لا تقبل تثبيت برامج مكافحة الفيروسات التقليدية، لذا يوفر مُرقاب حماية سلبية غير تدخلية على البوابة الطرفية.',
    whyThisVsLegacyEn:
      'Legacy SCADA/PLC assets cannot host endpoint antivirus agents; passive edge inspection protects them with zero downtime.',
    howToReadAr:
      'مؤشر العشوائية (Byte Entropy) وبقاء الحزمة (TTL) يوضحان فوراً ما إذا كانت الحزمة أصلية أم محقونة من مصدر مزوّر.',
    howToReadEn:
      'Byte entropy and sttl attributions verify packet authenticity before forwarding commands to industrial buses.',
  },
  'aramco-energy': {
    titleAr: 'منظومة الطاقة · أرامكو (التخصصي)',
    titleEn: 'Energy Operations · Saudi Aramco',
    badgeAr: 'بنية الطاقة السيادية والتحكم عن بُعد',
    badgeEn: 'Sovereign Energy & Access Telemetry',
    whatIsItAr:
      'وحدات مراقبة عمليات الطاقة وبوابات الدخول الذكية في الرياض والمنطقة الدبلوماسية والمؤتمرات.',
    whatIsItEn:
      'Energy telemetry hubs and fortified access-control gateways protecting high-sensitivity operations.',
    technicalActionAr:
      'يفرض مراقبة لحظية للاتصالات الصادرة غير المصرح بها (C2 Beaconing) ويفصل عقدة الحافة فوراً عند ظهور نبضة مشبوهة.',
    technicalActionEn:
      'Monitors outbound communication cadence for covert C2 beaconing and locks compromised access nodes in <100 ms.',
    whyThisVsLegacyAr:
      'التهديدات المتقدمة تستهدف منشآت الطاقة بهجمات يوم-صفر مخصصة لا تملك تواقيع سابقة، وهو ما صُمم كاشف ASAE-DNN لرصده.',
    whyThisVsLegacyEn:
      'Nation-state threats against energy infrastructure rely on bespoke zero-day exploits invisible to signature blacklists.',
    howToReadAr:
      'ارتفاع وزن مؤشر تكرار النبضات أو المنافذ المستهدفة ينبّه المشغّل بوجود محاولة استطلاع أو اتصال خارجي مريب.',
    howToReadEn:
      'Elevated beaconing or destination port entropy weights alert operators to covert outbound reconnaissance.',
  },
  healthcare: {
    titleAr: 'القطاع الصحي · مستشفى د. سليمان الحبيب',
    titleEn: 'Healthcare · Dr. Sulaiman Al Habib',
    badgeAr: 'أجهزة العناية الذكية والطاقة الاحتياطية',
    badgeEn: 'Smart Clinical & Backup Power IoT',
    whatIsItAr:
      'حساسات بيئة غرف العناية الذكية، أنظمة تنقية الهواء الطبية، ومحطات مراقبة الطاقة الاحتياطية للمستشفى.',
    whatIsItEn:
      'Smart clinical room telemetry, medical HVAC air-quality monitors, and critical hospital backup-power sensors.',
    technicalActionAr:
      'يعزل الحزم الشاذة أو محاولات الإغراق على مستوى بوابة الشبكة الطبية مع الإبقاء على سلامة الأجهزة الحيوية دون انقطاع.',
    technicalActionEn:
      'Quarantines malicious network sessions at the edge gateway VLAN while preserving clinical device stability.',
    whyThisVsLegacyAr:
      'في المنشآت الصحية، التوقف أو الفدية على طرفيات المبنى يهدد استمرارية الرعاية؛ التفسير الفوري يمنع العزل الخاطئ للأجهزة السليمة.',
    whyThisVsLegacyEn:
      'Blindly blocking clinical links can disrupt care; XAI proves exactly which rogue device is infected prior to quarantine.',
    howToReadAr:
      'يوضح تقرير الحادث بالضبط لماذا فُصلت الطرفية وكيف تُستعاد فور التحقق الأمني.',
    howToReadEn:
      'Incident reports detail why a node was flagged and allow one-click safe restoration after verification.',
  },
  'riyadh-gates': {
    titleAr: 'المعالم والبوابات والقطاعات السيادية',
    titleEn: 'Riyadh Landmarks & Sovereign Gates',
    badgeAr: 'الفيصلية · المملكة · البنوك · السفارات · STC',
    badgeEn: 'Towers, Telecom Core & Banking Hubs',
    whatIsItAr:
      'البنية التحتية الحساسة عبر برج المملكة، برج الفيصلية، المركز المصرفي، مركز اتصالات STC بالمرسلات، وبوابة السفارات.',
    whatIsItEn:
      'Core city infrastructure spanning Kingdom Centre, Al Faisaliah, Banking Hub, STC Al Mursalat telecom, and Diplomatic Gate.',
    technicalActionAr:
      'يربط الطرفيات الـ 7 بشبكة قيادة واحدة نحو بوابة الرياض المركزية مع رصد تزامن الهجمات المنسقة.',
    technicalActionEn:
      'Correlates 7 flagship infrastructure nodes back to the central Riyadh gateway to detect multi-vector lateral movement.',
    whyThisVsLegacyAr:
      'تعدد الجهات والمباني يجعل توحيد معيار التفسير الأمني على الحافة أمراً حاسماً للاستجابة الوطنية الموحدة.',
    whyThisVsLegacyEn:
      'Unifying explainable telemetry across telecom, banking, and diplomatic gates eliminates siloed blind spots.',
    howToReadAr:
      'انقر على أي نقطة على الخريطة أو في القائمة لفحص مؤشراتها السلوكية الحية وتنفيذ اختبار التهديد عليها مباشرة.',
    howToReadEn:
      'Click any landmark beacon on the map to inspect live XAI feature weights or run an isolated threat drill.',
  },
};

const FEATURE_GUIDES: Record<string, ExplainabilityGuideContent> = {
  f01: {
    titleAr: 'معدل تدفق الحزم (Packet Rate · pps)',
    titleEn: 'Packet Rate (pps)',
    badgeAr: 'مؤشر حجم التدفق الشبكي اللحظي',
    badgeEn: 'Real-Time Network Throughput Signal',
    whatIsItAr: 'عدد حزم البيانات التي ترسلها وتستقبلها الطرفية خلال الثانية الواحدة.',
    whatIsItEn: 'Number of network packets transmitted or received by the edge node per second.',
    technicalActionAr:
      'يقارن المعدل اللحظي بالمتوسط المرجعي للجهاز؛ الطفرات المفاجئة ترفع خطأ إعادة البناء MSE وتفعّل وزن LIME الموجب.',
    technicalActionEn:
      'Compares live pps against learned baseline variance; sudden bursts trigger high ASAE reconstruction loss and LIME weight.',
    whyThisVsLegacyAr:
      'العتبات الثابتة تطلق إنذارات كاذبة عند التحديثات الشرعية، بينما يربط النموذج المعدل مع بقية الميزات الـ 19.',
    whyThisVsLegacyEn:
      'Static rate-limiters trigger false alarms on benign bursts; ASAE evaluates packet rate alongside 19 correlated features.',
    howToReadAr:
      'الأجهزة المستقرة تعمل عادة بين 30–140 pps؛ القفزات الحادة فوق 500–800 pps مع وزن موجب تشير لهجوم إغراق أو C2.',
    howToReadEn:
      'Steady IoT sensors run ~30–140 pps; abrupt surges above 500–800 pps with positive weight indicate flooding or C2.',
  },
  f02: {
    titleAr: 'عشوائية البايتات (Byte Entropy)',
    titleEn: 'Payload Byte Entropy',
    badgeAr: 'مؤشر تشفير البيانات أو تهريبها',
    badgeEn: 'Payload Randomness & Exfiltration Metric',
    whatIsItAr: 'مقياس إحصائي (من 0 إلى 8 bits/Byte) يحدد مدى عشوائية محتوى الحزمة دون فك تشفيرها.',
    whatIsItEn: 'Statistical measure (0–8 bits/Byte) of payload randomness calculated without decrypting user data.',
    technicalActionAr:
      'يحسب توزيع البايتات داخل الحمولة ليكتشف الحمولة المشفرة المخفية أو أكواد الاستغلال المحقونة.',
    technicalActionEn:
      'Computes Shannon byte distribution across packet headers/payloads to expose obfuscated shells or covert tunnels.',
    whyThisVsLegacyAr:
      'يحلل سلوك الحمولة بخصوصية تامة دون الحاجة لفحص محتوى حساس (Deep Packet Decryption) وبكلفة معالجة ضئيلة.',
    whyThisVsLegacyEn:
      'Detects encrypted malware channels and exfiltration without expensive TLS decryption or privacy violation.',
    howToReadAr:
      'القيم الطبيعية غالباً دون 6.2 bits/B؛ تجاوزها مع وزن LIME أحمر يدل على قناة تشفير أو تسريب بيانات غير مصرح بها.',
    howToReadEn:
      'Values above 6.2 bits/B paired with high LIME attribution point to encrypted shellcode or unauthorized exfiltration.',
  },
  f03: {
    titleAr: 'مدة بقاء الحزمة (Source TTL · sttl)',
    titleEn: 'Source Time-To-Live (sttl)',
    badgeAr: 'مؤشر مسار الشبكة وكشف التزوير',
    badgeEn: 'Routing Hop Integrity Indicator',
    whatIsItAr: 'عداد القفزات الشبكية المسموح بها للحزمة قبل انتهاء صلاحيتها بين المصدر والوجهة.',
    whatIsItEn: 'Hop-limit field decremented at each router hop between origin and edge gateway.',
    technicalActionAr:
      'يرصد أي هبوط أو تغير حاد في قيمة TTL يدل على إعادة توجيه المسار أو حقن حزم من جهاز خارجي منتحل.',
    technicalActionEn:
      'Identifies unexpected sttl jumps or drops caused by Man-in-the-Middle routing or spoofed external sources.',
    whyThisVsLegacyAr:
      'أجهزة المراقبة التي تعتمد على IP فقط تنخدع بانتحال العنوان (IP Spoofing)، لكن بصمة TTL تكشف اختلاف المسار الحقيقي.',
    whyThisVsLegacyEn:
      'IP allowlists can be bypassed by address spoofing, whereas anomalous sttl values expose forged network origins.',
    howToReadAr:
      'بقاء TTL ثابتاً (مثل 64 أو 128) يعني اتصالاً محلياً سليماً؛ وتذبذبه بوزن موجب علامة قوية على حقن أو اختطاف مسار.',
    howToReadEn:
      'Consistent TTL confirms local origin; abrupt deviation with positive weight warns of spoofed hops or MitM relay.',
  },
  f04: {
    titleAr: 'طلبات الاتصال غير المكتملة (SYN Ratio)',
    titleEn: 'Half-Open SYN Spike',
    badgeAr: 'مؤشر فحص المنافذ وهجمات الإغراق',
    badgeEn: 'Port-Scan & SYN Flood Signal',
    whatIsItAr: 'نسبة حزم بدء اتصال TCP (SYN) التي لا يكتمل بعدها تبادل المصافحة الثلاثية المعتاد.',
    whatIsItEn: 'Ratio of TCP SYN handshakes initiated without completing full ACK session establishment.',
    technicalActionAr:
      'يتعقب زيادة الطلبات نصف المفتوحة لحظياً للكشف عن محاولات مسح الشبكة الداخلية أو استنزاف موارد الطرفية.',
    technicalActionEn:
      'Tracks half-open handshake buildup per sliding window to expose internal port scans or SYN exhaustion attacks.',
    whyThisVsLegacyAr:
      'أنظمة الفحص الدورية قد تكتشف المسح بعد فوات الأوان، بينما يلتقطها ASAE فوراً ويقطع الجلسة في أقل من 100 ms.',
    whyThisVsLegacyEn:
      'Batch log analyzers catch scans minutes later; edge inference intercepts half-open scans before lateral discovery completes.',
    howToReadAr:
      'في الوضع الآمن تقترب النسبة من الصفر؛ ارتفاعها بوزن موجب يعني وجود أداة فحص أو برمجية خبيثة تبحث عن منافذ مفتوحة.',
    howToReadEn:
      'Near-zero values are healthy; spikes flagged in red indicate active reconnaissance scanning or SYN flood.',
  },
  f05: {
    titleAr: 'تباعد الفاصل الزمني (Inter-Arrival Time)',
    titleEn: 'Inter-Arrival Timing Drift',
    badgeAr: 'مؤشر النبضات الآلية (Beaconing)',
    badgeEn: 'Botnet & C2 Cadence Signature',
    whatIsItAr: 'الفارق الزمني بالمللي ثانية بين وصول كل حزمة والتي تليها إلى بوابة الحافة.',
    whatIsItEn: 'Millisecond interval variance between consecutive packets arriving from the same node.',
    technicalActionAr:
      'يكشف الأنماط الدورية الرتيبة للبرمجيات الخبيثة أو التأخيرات غير الطبيعية الناتجة عن حقن أوامر التحكم.',
    technicalActionEn:
      'Separates organic sensor telemetry jitter from rigid periodic malware check-ins or bursty bot loops.',
    whyThisVsLegacyAr:
      'الهجمات الصامتة تخفض معدل حزمها لتجاوز فحص الحجم، لكنها تنكشف فوراً عبر بصمة الفاصل الزمني الدقيقة.',
    whyThisVsLegacyEn:
      'Low-and-slow APT beacons evade volume alarms, yet stand out clearly in inter-arrival timing features.',
    howToReadAr:
      'الانتظام المستقر يطابق دورة الحساس؛ الانحراف بوزن موجب يؤكد وجود جدول نبضات خارجي مشبوه.',
    howToReadEn:
      'Natural sensor intervals appear safe; positive anomaly weight uncovers automated C2 check-in schedules.',
  },
  f06: {
    titleAr: 'تشتت المنافذ المستهدفة (Destination Port Spread)',
    titleEn: 'Destination Port Entropy',
    badgeAr: 'مؤشر الحركة الجانبية داخل الشبكة',
    badgeEn: 'Lateral Movement & Probing Indicator',
    whatIsItAr: 'عدد وتنوع أرقام المنافذ (Ports) التي تحاول الطرفية الوصول إليها خلال نافذة القياس.',
    whatIsItEn: 'Breadth and entropy of destination TCP/UDP ports contacted by the device within the window.',
    technicalActionAr:
      'يرصد خروج الطرفية من منافذها المحددة (مثل 1883 لـ MQTT) إلى منافذ خدمات إدارية مثل SSH/Telnet/SMB.',
    technicalActionEn:
      'Flags departures from single-purpose IoT ports (e.g., 1883/502) toward administrative ports like 22, 23, or 445.',
    whyThisVsLegacyAr:
      'أغلب أجهزة IoT تتصل بمنفذ واحد ثابت؛ لذا يمثل توسع المنافذ إشارة شبه مؤكدة على إصابة الجهاز وتحوّله لمهاجم.',
    whyThisVsLegacyEn:
      'IoT endpoints are single-purpose; port diversification immediately exposes compromised firmware attempting lateral propagation.',
    howToReadAr:
      'كلما اتسع نطاق المنافذ ارتفع الوزن الموجب وأصبح العزل الفوري ضرورياً لحماية الأجهزة المجاورة.',
    howToReadEn:
      'Any sudden rise in port spread with positive weight warrants immediate isolation to stop internal spread.',
  },
};

export function getFeatureExplainabilityGuide(
  featureId: string,
  code: string,
  labelAr: string,
  labelEn: string
): ExplainabilityGuideContent {
  if (FEATURE_GUIDES[featureId]) {
    return FEATURE_GUIDES[featureId];
  }

  return {
    titleAr: `${labelAr} (${code})`,
    titleEn: `${labelEn} (${code})`,
    badgeAr: 'مؤشر سلوكي من حزمة الـ 20 ميزة (UNSW-NB15)',
    badgeEn: 'UNSW-NB15 Edge Behavioral Telemetry Feature',
    whatIsItAr: `المؤشر السلوكي (${labelAr} · ${code}) وهو أحد الأبعاد العشرين المعتمدة في تقييم هوية الاتصال الشبكي للطرفية.`,
    whatIsItEn: `Behavioral telemetry feature (${labelEn} · ${code}) within the 20-feature UNSW-NB15 edge inspection vector.`,
    technicalActionAr: `يدخل (${code}) إلى شبكة ASAE لحساب انحراف إعادة البناء، ثم يحسب مفسّر LIME وزنه التفسيري المحلي عند الاشتباه.`,
    technicalActionEn: `Feeds directly into ASAE reconstruction loss and is locally weighted by Optimized LIME when an anomaly triggers.`,
    whyThisVsLegacyAr: `بدلاً من تجاهل خصائص الجلسات الدقيقة في الجدران النارية التقليدية، يدمج مُرقاب (${code}) كدليل رقمي قابل للتدقيق.`,
    whyThisVsLegacyEn: `Rather than relying on blind perimeter rules, Morqab evaluates (${code}) to surface auditable behavioral evidence.`,
    howToReadAr: `القيمة الخضراء تعني تطابق (${code}) مع التشغيل الآمن؛ والوزن الموجب بالأحمر يحدد مساهمته المباشرة في الإنذار.`,
    howToReadEn: `Green status indicates baseline compliance for (${code}); red positive weights mark direct contribution to the alert.`,
  };
}
