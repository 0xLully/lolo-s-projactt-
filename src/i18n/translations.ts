import { Language } from '../types/ids';

export interface UiCopy {
  brand: string;
  nav: {
    home: string;
    sectors: string;
    fleet: string;
    map: string;
    telemetry: string;
    audit: string;
    benchmark: string;
    adapter: string;
  };
  sidebar: {
    openMenu: string;
    closeMenu: string;
    navSection: string;
    filterSection: string;
    opsSection: string;
  };
  home: {
    eyebrow: string;
    title: string;
    subtitle: string;
    metricSpeedLabel: string;
    metricSpeedValue: string;
    metricSpeedNote: string;
    metricFaithLabel: string;
    metricFaithValue: string;
    metricFaithNote: string;
    metricRecallLabel: string;
    metricRecallValue: string;
    metricRecallNote: string;
    metricSizeLabel: string;
    metricSizeValue: string;
    metricSizeNote: string;
    protectedScopeTitle: string;
    protectedScopeSub: string;
    liveDemoTitle: string;
    liveDemoSub: string;
    selectDeviceHint: string;
    openFleetBtn: string;
    openAuditBtn: string;
    openBenchmarkBtn: string;
    quickTestBtn: string;
    safeCountLabel: string;
    alertCountLabel: string;
    isolatedCountLabel: string;
    storyTitle: string;
    storySub: string;
    protectionTitle: string;
    protectionDesc: string;
    isolationTitle: string;
    isolationDesc: string;
    methodologyTitle: string;
    methodologyDesc: string;
    timerTitle: string;
    timerIdleNote: string;
    timerRunningNote: string;
    timerDoneNote: string;
    prototypeNote: string;
    workflowTitle: string;
    workflowSub: string;
    stepsTitle: string;
    stepsDesc: string;
    toolsTitle: string;
    toolsDesc: string;
    eventLogTitle: string;
    eventLogDesc: string;
    eventLogLink: string;
    handlersTitle: string;
    handlersDesc: string;
  };
  simulateCta: string;
  switchLangLabel: string;
  themeLight: string;
  themeDark: string;
  toolbar: {
    demoScenario: string;
    scenarios: {
      normal: string;
      zeroDay: string;
      isolated: string;
    };
    edgeTarget: string;
    autoIsolate: string;
    on: string;
    off: string;
    pauseStream: string;
    startStream: string;
    resetEnv: string;
    simulatedEngine: string;
    fastApiLive: string;
  };
  alertBanner: {
    titlePrefix: string;
    zeroDayTag: string;
    anomalyScore: string;
    recallLabel: string;
    xaiSpeedLabel: string;
    vsBaseline: string;
    inspectXai: string;
    isolateNow: string;
  };
  topology: {
    title: string;
    subtitle: string;
    cityBadge: string;
    normalLink: string;
    alertLink: string;
    isolatedLink: string;
    zoneKafd: string;
    zoneAbuBakr: string;
    zoneMetro: string;
    zoneGates: string;
    arteryKingFahd: string;
    arteryAbuBakr: string;
    arteryMetroLine: string;
    isolatedBadge: string;
    anomalyBadge: string;
    activeIncident: string;
    tailoredScenario: string;
    simulatePrefix: string;
    isolateNode: string;
    restoreNode: string;
    statusNormal: string;
    statusAlert: string;
    statusIsolated: string;
    statusHub: string;
    allNormalBanner: string;
    alertActiveBanner: string;
    isolatedActiveBanner: string;
    zoomIn: string;
    zoomOut: string;
    resetView: string;
    zoneDevicesTitle: string;
    zoneDevicesSub: string;
    showAllZones: string;
    isolateThisDevice: string;
    resetDemoAll: string;
    sub100Badge: string;
    resolvedMessage: string;
    mapOnlyMode: string;
    exitMapOnly: string;
    escHint: string;
  };
  incident: {
    redAlertTitlePrefix: string;
    locationLabel: string;
    deviceLabel: string;
    autoCycleRunning: string;
    autoCycleDone: string;
    stageDetected: string;
    stageIsolated: string;
    stageRestored: string;
    reportTitle: string;
    reportSub: string;
    howOccurredLabel: string;
    xaiIndicatorsLabel: string;
    responseSummaryLabel: string;
    responseSummaryText: string;
    dismissReport: string;
    under100Label: string;
  };
  fleet: {
    title: string;
    monitoredNodes: string;
    allEnterprises: string;
    enterprises: {
      'abu-bakr': string;
      metro: string;
      kafd: string;
      sabic: string;
      'aramco-energy': string;
      healthcare: string;
      'riyadh-gates': string;
    };
    alertWord: string;
    isolatedWord: string;
    inspecting: string;
    testAttack: string;
    isolate: string;
    restoreAccess: string;
    featuresBadge: string;
  };
  chart: {
    title: string;
    streaming: string;
    paused: string;
    focusedNode: string;
    asaeError: string;
    packetRate: string;
    byteEntropy: string;
    currentLabel: string;
    anomalyScore: string;
    xaiLatency: string;
    sampleTime: string;
    threshold: string;
  };
  xai: {
    cardEyebrow: string;
    title: string;
    normalDecision: string;
    intrusionDecision: string;
    zeroDayTag: string;
    isolatedDecision: string;
    nodeLabel: string;
    latencyLabel: string;
    latencyUnit: string;
    latencyTarget: string;
    faithfulnessLabel: string;
    recallLabel: string;
    robustnessLabel: string;
    robustHigh: string;
    robustMod: string;
    topFeaturesTitle: string;
    topFeaturesSub: string;
    showAll20: string;
    showTop5: string;
    intrusionDriver: string;
    normalSupport: string;
    perturbedMarker: string;
    viewAuditLog: string;
    viewBenchmark: string;
    isolateNow: string;
    isolateSubtext: string;
    restoreDevice: string;
    technicalDrawerTitle: string;
    technicalDrawerSub: string;
    noiseLabel: string;
    baselineWord: string;
    selectPrompt: string;
    liveSignalDrawer: string;
  };
  diagram: {
    title: string;
    subtitlePrefix: string;
    subtitleMid: string;
    subtitleEnd: string;
  };
  audit: {
    title: string;
    subtitle: string;
    exportCsv: string;
    searchPlaceholder: string;
    allEvents: string;
    detections: string;
    manualIsolation: string;
    autoIsolation: string;
    restored: string;
    empty: string;
    colTime: string;
    colNode: string;
    colAction: string;
    colScore: string;
    colLatency: string;
    colRationale: string;
  };
  benchmark: {
    title: string;
    piLabel: string;
    jetsonLabel: string;
    quantizedLabel: string;
    baselineLabel: string;
    beforeAfterTitle: string;
    beforeAfterSub: string;
    speedCompareTitle: string;
    sizeCompareTitle: string;
    afterTag: string;
    beforeTag: string;
    speedGoalNote: string;
    sizeGoalNote: string;
    breakdownTitle: string;
    breakdownSub: string;
    totalLabel: string;
    compressionTitle: string;
    compressionSub: string;
    calibrationNote: string;
    catalogTitle: string;
    catalogSub: string;
    all20: string;
    colFeature: string;
    colKey: string;
    colCategory: string;
    colBaseline: string;
    colImportance: string;
    colMeaning: string;
  };
  adapter: {
    title: string;
    subtitle: string;
    simMode: string;
    apiMode: string;
    urlLabel: string;
    tokenLabel: string;
    tokenPlaceholder: string;
    testBtn: string;
    testingBtn: string;
    activeAdapterLabel: string;
    simAdapterName: string;
    apiAdapterName: string;
    payloadPreview: string;
    contractTitle: string;
    contractSub: string;
    colMethod: string;
    colPath: string;
    colFrontendCall: string;
    colBehavior: string;
    connectedMsg: string;
    fallbackMsg: string;
    sidebarTitle: string;
    sidebarPlaceholder: string;
    sidebarApplyBtn: string;
    sidebarLocalBtn: string;
    sidebarTesting: string;
    sidebarStatusLocal: string;
    sidebarStatusRemote: string;
    sidebarStatusFallback: string;
  };
}

export const COPY: Record<Language, UiCopy> = {
  en: {
    brand: 'مُرقاب | Morqab',
    nav: {
      home: 'Command Center',
      sectors: 'Critical Sectors & Assets',
      fleet: 'Connected Fleet & Roads',
      map: 'Live Operations Map',
      telemetry: 'Live Telemetry & XAI',
      audit: 'Incidents & Compliance Log',
      benchmark: 'Performance Benchmark',
      adapter: 'Edge Engine Binding',
    },
    sidebar: {
      openMenu: 'Show Menu',
      closeMenu: 'Hide Menu',
      navSection: 'Operations Workspace',
      filterSection: 'Riyadh Sector Filter',
      opsSection: 'Engine Controls',
    },
    home: {
      eyebrow: 'NATIONAL & ENTERPRISE EDGE INTRUSION DEFENSE · RIYADH',
      title: 'Proactive Behavioral Anomaly Detection and Sub-100ms Edge Containment.',
      subtitle:
        'Autonomous on-premise edge inspection across 24 critical infrastructure facilities in Riyadh—enforcing local zero-day containment, causal feature attribution, and uninterrupted sector continuity.',
      metricSpeedLabel: 'XAI Attribution Latency',
      metricSpeedValue: '88 ms',
      metricSpeedNote: 'Verified below 100 ms threshold',
      metricFaithLabel: 'Causal Faithfulness (AUC)',
      metricFaithValue: '92%',
      metricFaithNote: 'Direct behavioral feature attribution',
      metricRecallLabel: 'Zero-Day Detection Recall',
      metricRecallValue: '97.35%',
      metricRecallNote: 'Signatureless behavioral drift engine',
      metricSizeLabel: 'INT8 Model Footprint',
      metricSizeValue: '74% smaller',
      metricSizeNote: '3.85 MB quantized on-device memory',
      protectedScopeTitle: 'Critical Sectors & Infrastructure Zones',
      protectedScopeSub: 'Inspect operational readiness, telemetry latency, and isolation posture by sector.',
      liveDemoTitle: 'Live Behavioral Telemetry & XAI Diagnostics',
      liveDemoSub:
        'Select any monitored edge node to inspect live stream baselines or trigger sub-100ms containment.',
      selectDeviceHint: 'Active Monitored Node',
      openFleetBtn: 'Inspect All 24 Critical Nodes',
      openAuditBtn: 'Open Compliance & Incident Log',
      openBenchmarkBtn: 'Technical Architecture & Benchmarks',
      quickTestBtn: 'Simulate Node Threat',
      safeCountLabel: 'Nominal',
      alertCountLabel: 'Critical Anomaly',
      isolatedCountLabel: 'Isolated',
      storyTitle: 'Operational Containment Lifecycle',
      storySub: 'Deterministic pipeline from packet capture to causal forensic attribution and VLAN isolation.',
      protectionTitle: '1. Behavioral Baseline Profiling',
      protectionDesc:
        'Continuously evaluates 20 high-signal traffic indicators against verified on-device operating baselines.',
      isolationTitle: '2. Deterministic Edge Isolation',
      isolationDesc:
        'Quarantines only the compromised endpoint VLAN within < 100 ms while preserving cross-sector availability.',
      methodologyTitle: '3. Transparent Forensic XAI',
      methodologyDesc:
        'Dual-quantized inference combined with local LIME attribution outputs auditable root causes per alert.',
      timerTitle: '4. Containment Response Timer (< 100 ms)',
      timerIdleNote: 'Armed: Detection -> Isolation -> Baseline Recovery (< 100 ms).',
      timerRunningNote: 'Executing edge quarantine on affected node...',
      timerDoneNote: 'Threat contained and safe operations restored in under 100 ms',
      prototypeNote:
        'Monitoring Scope: 24 Critical Facilities — Riyadh · Engine State: Active (INT8)',
      workflowTitle: 'Forensic Pipeline & Incident Audit',
      workflowSub:
        'End-to-end verification across edge telemetry capture, attribution, and quarantine enforcement.',
      stepsTitle: 'Containment Stages',
      stepsDesc:
        '1) Baseline verification -> 2) Behavioral drift detection -> 3) Causal attribution & isolation -> 4) Safe restoration.',
      toolsTitle: 'Deployed Modules',
      toolsDesc:
        'INT8 ASAE-DNN detector monitoring 20 selected features from 43, paired with local LIME attribution.',
      eventLogTitle: 'Compliance Event Log',
      eventLogDesc:
        'Immutable operational timeline recording asset coordinates, anomaly score, latency, and mitigation outcome.',
      eventLogLink: 'View Compliance Log',
      handlersTitle: 'Real-Time Execution Handlers',
      handlersDesc:
        'Four sequential sub-100ms handlers: packet capture -> drift scoring -> root-cause extraction -> quarantine lock.',
    },
    simulateCta: 'Simulate Attack',
    switchLangLabel: 'العربية',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    toolbar: {
      demoScenario: 'Scenario',
      scenarios: {
        normal: 'Normal',
        zeroDay: 'Unfamiliar Threat',
        isolated: 'Device Isolated',
      },
      edgeTarget: 'Site Device',
      autoIsolate: 'Auto-Isolate',
      on: 'On',
      off: 'Off',
      pauseStream: 'Pause',
      startStream: 'Resume',
      resetEnv: 'Reset',
      simulatedEngine: 'Local Engine Mode',
      fastApiLive: 'Live Server Link',
    },
    alertBanner: {
      titlePrefix: 'Unusual behavior detected on',
      zeroDayTag: 'New Threat',
      anomalyScore: 'Risk level',
      recallLabel: 'Detection accuracy',
      xaiSpeedLabel: 'Explanation speed',
      vsBaseline: 'down from 170–223 ms previously',
      inspectXai: 'See Why It Was Flagged',
      isolateNow: 'Stop & Isolate Threat Now',
    },
    topology: {
      title: 'Riyadh City-Wide Edge Monitoring Map',
      subtitle: 'Click any Riyadh corridor, Metro, KAFD, or electronic gate pin to inspect telemetry or stop a threat.',
      cityBadge: 'Riyadh · City Edge Mesh',
      normalLink: 'Normal',
      alertLink: 'Unusual Behavior',
      isolatedLink: 'Isolated',
      zoneKafd: 'KAFD · Financial District',
      zoneAbuBakr: 'Abu Bakr Al Siddiq Rd',
      zoneMetro: 'Riyadh Metro Corridor',
      zoneGates: 'Electronic Gates & Facilities',
      arteryKingFahd: 'King Fahd Rd',
      arteryAbuBakr: 'Abu Bakr Al Siddiq Rd',
      arteryMetroLine: 'Riyadh Metro Line',
      isolatedBadge: 'ISOLATED',
      anomalyBadge: 'ALERT',
      activeIncident: 'Active incident:',
      tailoredScenario: 'Ready to test:',
      simulatePrefix: 'Test:',
      isolateNode: 'Stop & Isolate Threat Now',
      restoreNode: 'Restore Normal Path',
      statusNormal: '● Operating Safely',
      statusAlert: '▲ Unusual Activity',
      statusIsolated: '■ Isolated',
      statusHub: '● Riyadh Hub Active',
      allNormalBanner: 'All 24 Riyadh monitoring sites are operating safely',
      alertActiveBanner: 'Unfamiliar threat detected at',
      isolatedActiveBanner: 'Threat stopped before spreading — isolated',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      resetView: 'Reset View',
      zoneDevicesTitle: 'Zone Edge Devices',
      zoneDevicesSub: 'Isolate any single device without affecting the rest of the network.',
      showAllZones: 'All Zones',
      isolateThisDevice: 'Isolate This Device Now',
      resetDemoAll: 'Reset Baseline',
      sub100Badge: '< 100 ms',
      resolvedMessage: 'Threat neutralized and safe operations restored (< 100 ms)',
      mapOnlyMode: 'Map Only',
      exitMapOnly: 'Exit Map View',
      escHint: 'ESC',
    },
    incident: {
      redAlertTitlePrefix: 'CRITICAL ANOMALY DETECTED AT',
      locationLabel: 'Location / Zone',
      deviceLabel: 'Targeted Device',
      autoCycleRunning: 'Autonomous edge containment active: Critical Alert → Proactive Isolation → Safe Recovery (< 100 ms)',
      autoCycleDone: 'Threat neutralized and safe operations restored in under 100 ms',
      stageDetected: '1. Critical Behavioral Anomaly Detected',
      stageIsolated: '2. Immediate Proactive Isolation (< 100 ms)',
      stageRestored: '3. Threat Neutralized & Safe Operation Restored',
      reportTitle: 'Executive Incident Summary — Morqab Detection & Containment',
      reportSub: 'Root-cause and attack-path analysis for the affected Riyadh endpoint with sub-100ms recovery.',
      howOccurredLabel: 'Root-cause & attack-path analysis',
      xaiIndicatorsLabel: 'Critical behavioral XAI indicators',
      responseSummaryLabel: 'Morqab Autonomous Response',
      responseSummaryText:
        'Morqab detected the critical behavioral anomaly on-device in 88 ms, executed immediate proactive isolation of the compromised endpoint to block lateral spread, and neutralized the threat with safe operation restored in under 100 ms.',
      dismissReport: 'Dismiss Report',
      under100Label: 'Resolved in < 100 ms',
    },
    fleet: {
      title: 'Riyadh City IoT Fleet',
      monitoredNodes: 'sites monitored',
      allEnterprises: 'All Riyadh Sites',
      enterprises: {
        'abu-bakr': 'Abu Bakr Rd',
        metro: 'Riyadh Metro',
        kafd: 'KAFD Financial',
        sabic: 'SABIC · Qurtubah',
        'aramco-energy': 'Saudi Aramco · Riyadh',
        healthcare: 'Dr. Sulaiman Al Habib',
        'riyadh-gates': 'Saudi Enterprises & Gates',
      },
      alertWord: 'alert',
      isolatedWord: 'isolated',
      inspecting: 'Selected',
      testAttack: 'Test Threat',
      isolate: 'Stop & Isolate',
      restoreAccess: 'Restore Normal Path',
      featuresBadge: '20 key signals',
    },
    chart: {
      title: 'Live Network Signal',
      streaming: 'Live',
      paused: 'Paused',
      focusedNode: 'Device',
      asaeError: 'Anomaly Level',
      packetRate: 'Packet Rate',
      byteEntropy: 'Data Randomness',
      currentLabel: 'Current',
      anomalyScore: 'Risk Score',
      xaiLatency: 'Explanation Speed',
      sampleTime: 'Time',
      threshold: 'Alert Limit (0.35)',
    },
    xai: {
      cardEyebrow: 'Why It Was Flagged',
      title: 'Live Status & Clear Reason',
      normalDecision: 'Operating Safely',
      intrusionDecision: 'Unusual Threat Detected',
      zeroDayTag: 'New Threat',
      isolatedDecision: 'Threat Stopped & Isolated',
      nodeLabel: 'Device',
      latencyLabel: 'Explanation Speed',
      latencyUnit: 'ms',
      latencyTarget: 'under 100 ms target',
      faithfulnessLabel: 'Explanation Accuracy',
      recallLabel: 'Detection Accuracy',
      robustnessLabel: 'Stability',
      robustHigh: 'High',
      robustMod: 'Moderate',
      topFeaturesTitle: 'Main signs & everyday reasons',
      topFeaturesSub:
        'When a threat is active, red bars show why traffic or connections looked suspicious. During safe operation, green bars confirm normal activity.',
      showAll20: 'View all 20 signs',
      showTop5: 'Show top 5 signs',
      intrusionDriver: 'Why it looked suspicious',
      normalSupport: 'Within safe baseline',
      perturbedMarker: 'With noise check',
      viewAuditLog: 'Security Log',
      viewBenchmark: 'Performance Comparison',
      isolateNow: 'Stop & Isolate Threat Now',
      isolateSubtext: 'Block suspicious traffic and isolate this device immediately',
      restoreDevice: 'Restore Normal Path',
      technicalDrawerTitle: 'Reliability Check & Live Activity Chart',
      technicalDrawerSub: 'Add slight signal noise to confirm the main reasons stay consistent and clear.',
      noiseLabel: 'Noise level:',
      baselineWord: 'usual',
      selectPrompt: 'Select any Riyadh device to inspect its status and clear explanation.',
      liveSignalDrawer: 'Live Network Activity Chart',
    },
    diagram: {
      title: 'Model Compression & Speedup Flow',
      subtitlePrefix: 'Click any step to see how compressing both detector and explainer reaches',
      subtitleMid: 'explanation speed and a',
      subtitleEnd: 'smaller footprint on edge hardware.',
    },
    audit: {
      title: 'Event Log & Decision Reasons',
      subtitle: 'Clear timeline of what happened, when it started, why it was flagged, and when each device was isolated and restored.',
      exportCsv: 'Export CSV',
      searchPlaceholder: 'Search by device, IP, or reason...',
      allEvents: 'All Events',
      detections: 'Alerts',
      manualIsolation: 'Manual Isolation',
      autoIsolation: 'Auto-Isolation',
      restored: 'Restored',
      empty: 'No events match your search.',
      colTime: 'Time (UTC)',
      colNode: 'Device',
      colAction: 'Action',
      colScore: 'Risk',
      colLatency: 'Speed',
      colRationale: 'Plain Reason & Evidence',
    },
    benchmark: {
      title: 'Technical Benchmark & Model Compression (XAI)',
      piLabel: 'Raspberry Pi 4B',
      jetsonLabel: 'NVIDIA Jetson Nano',
      quantizedLabel: 'Compressed INT8 (After)',
      baselineLabel: 'Standard FP32 (Before)',
      beforeAfterTitle: 'Before vs. After Compression & Speedup',
      beforeAfterSub: 'Clear comparison showing how edge quantization accelerates explanation time and shrinks memory.',
      speedCompareTitle: 'Explanation Speed',
      sizeCompareTitle: 'Model Memory Footprint',
      afterTag: 'Dual-Quantized',
      beforeTag: 'Uncompressed Baseline',
      speedGoalNote: 'Passes the < 100 ms real-time edge threshold (55%+ faster than 170–223 ms)',
      sizeGoalNote: '74% smaller footprint fits comfortably in edge device memory',
      breakdownTitle: 'Execution Time per Stage',
      breakdownSub: 'Compressing both the ASAE-DNN detector and LIME explainer keeps total response under 100 ms.',
      totalLabel: 'Total',
      compressionTitle: 'Signal Selection Pipeline (43 → 20)',
      compressionSub: 'ASAE bottleneck with L1 regularization removes 23 redundant signals.',
      calibrationNote: 'Quantization-Aware Training preserves 97.35% detection recall with only a 0.20% difference from full precision.',
      catalogTitle: '20 Selected Network Signals',
      catalogSub: 'Everyday meaning of each signal kept after ASAE + L1 selection.',
      all20: 'All 20 Signals',
      colFeature: 'Signal Name',
      colKey: 'Key',
      colCategory: 'Group',
      colBaseline: 'Normal',
      colImportance: 'Weight',
      colMeaning: 'Plain Meaning',
    },
    adapter: {
      title: 'Edge Backend & Python FastAPI Hook',
      subtitle: 'Switch between the built-in simulated mode and a live Python FastAPI/Flask server running on Raspberry Pi or Jetson Nano.',
      simMode: 'Built-in Simulated Mode',
      apiMode: 'Python FastAPI Endpoint',
      urlLabel: 'FastAPI Base URL',
      tokenLabel: 'Optional Bearer Token',
      tokenPlaceholder: 'Optional edge token',
      testBtn: 'Test Connection',
      testingBtn: 'Checking...',
      activeAdapterLabel: 'Active source:',
      simAdapterName: 'Built-in Simulated Adapter',
      apiAdapterName: 'FastAPI REST Adapter',
      payloadPreview: 'Live Adapter Output (JSON)',
      contractTitle: 'FastAPI / Flask REST Contract',
      contractSub: 'Implement these four endpoints on your edge device to stream real inference.',
      colMethod: 'Method',
      colPath: 'Endpoint',
      colFrontendCall: 'Adapter Call',
      colBehavior: 'Purpose',
      connectedMsg: 'Connected to live FastAPI server at',
      fallbackMsg: 'External server not configured or unreachable — running smoothly on local sub-100ms simulation.',
      sidebarTitle: 'External Server (Optional API URL)',
      sidebarPlaceholder: 'https://your-api.example.com',
      sidebarApplyBtn: 'Connect',
      sidebarLocalBtn: 'Use Local',
      sidebarTesting: 'Checking...',
      sidebarStatusLocal: 'Local simulation (< 100 ms)',
      sidebarStatusRemote: 'External server active',
      sidebarStatusFallback: 'Server unreachable — using local fallback',
    },
  },
  ar: {
    brand: 'مُرقاب | Morqab',
    nav: {
      home: 'مركز القيادة',
      sectors: 'القطاعات والمنشآت الحرجة',
      fleet: 'أسطول المركبات والطرق الذكية',
      map: 'خريطة العمليات الحية',
      telemetry: 'القياس الحي والتفسير',
      audit: 'سجل الحوادث والامتثال',
      benchmark: 'المعايير التقنية والمقارنة',
      adapter: 'ربط المحرك',
    },
    sidebar: {
      openMenu: 'إظهار القائمة',
      closeMenu: 'إخفاء القائمة',
      navSection: 'نطاقات المنصة',
      filterSection: 'تصفية قطاعات الرياض',
      opsSection: 'عمليات المحرك الطرفي',
    },
    home: {
      eyebrow: 'منظومة القيادة والسيطرة السيبرانية للأصول الحرجة — الرياض',
      title: 'رصد فوري للشذوذ السلوكي وعزل استباقي للطرفيات في أقل من 100 مللي ثانية.',
      subtitle:
        'محرك استدلال محلي مكمّم (INT8) يراقب 24 منشأة حيوية ومحاور مرورية في الرياض، مع استخلاص سببي فوري لمؤشرات الاختراق وتنفيذ عزل الشبكة الطرفي دون اعتماد على السحابة.',
      metricSpeedLabel: 'زمن التفسير السببي (XAI)',
      metricSpeedValue: '88 مللي ثانية',
      metricSpeedNote: 'استجابة حتمية تحت عتبة 100 ms',
      metricFaithLabel: 'موثوقية الإسناد السببي',
      metricFaithValue: '92%',
      metricFaithNote: 'تطابق مباشر مع مؤشرات التدفق',
      metricRecallLabel: 'دقة رصد التهديدات الصفرية',
      metricRecallValue: '97.35%',
      metricRecallNote: 'كشف سلوكي بدون توقيع مسبق',
      metricSizeLabel: 'ضغط بصمة المحرك (INT8)',
      metricSizeValue: 'انخفاض الحجم 74%',
      metricSizeNote: 'تشغيل محلي بسعة 3.85 ميجابايت',
      protectedScopeTitle: 'القطاعات الحرجة ومناطق المراقبة — الرياض',
      protectedScopeSub: 'استعراض الجاهزية التشغيلية وزمن الاستجابة وحالة العزل حسب كل قطاع.',
      liveDemoTitle: 'القياس الشبكي اللحظي والتحليل التفسيري (XAI)',
      liveDemoSub:
        'مراقبة خط الأساس السلوكي للطرفية واستعراض مؤشرات الشذوذ العشرين وتنفيذ الاحتواء الفوري.',
      selectDeviceHint: 'الطرفية قيد الفحص',
      openFleetBtn: 'عرض جميع المنشآت والطرفيات (24)',
      openAuditBtn: 'سجل الحوادث والامتثال',
      openBenchmarkBtn: 'المعايير التقنية ومقارنة الأداء',
      quickTestBtn: 'اختبار احتواء الطرفية',
      safeCountLabel: 'مستقر',
      alertCountLabel: 'شذوذ سلوكي حرج',
      isolatedCountLabel: 'معزول شبكياً',
      storyTitle: 'دورة الكشف والاحتواء الطرفي',
      storySub: 'سلسلة تنفيذ حتمية من التقاط الحزم وحتى التفسير الجنائي والعزل الشبكي تحت 100 مللي ثانية.',
      protectionTitle: '١. قياس خط الأساس السلوكي',
      protectionDesc:
        'فحص مستمر لعشرين مؤشراً شبكياً منتقياً ومقارنتها ببصمة التشغيل السليمة لكل طرفية في الحقل.',
      isolationTitle: '٢. العزل الحتمي على الحافة',
      isolationDesc:
        'تطبيق عزل VLAN على الطرفية المتأثرة فقط خلال أقل من 100 مللي ثانية لضمان استمرارية بقية القطاعات.',
      methodologyTitle: '٣. التفسير الجنائي الموضّح (XAI)',
      methodologyDesc:
        'تكميم مزدوج خفيف مقروناً بخوارزمية LIME الموضعية لتوثيق السبب الرقمي الدقيق لكل قرار عزل.',
      timerTitle: '٤. مؤقت الاحتواء والاسترداد (< 100 ms)',
      timerIdleNote: 'في وضع الاستعداد: يرصد الكشف ← العزل الشبكي ← الاستعادة في أقل من 100 ms.',
      timerRunningNote: 'تنفيذ العزل الاستباقي على الطرفية المصابة...',
      timerDoneNote: 'اكتمل تحييد التهديد واستعادة التشغيل الآمن في أقل من 100 ms',
      prototypeNote:
        'نطاق المراقبة: 24 منشأة حيوية — الرياض · حالة المحرك: نشط (INT8)',
      workflowTitle: 'سلسلة المعالجة الأمنية وسجل الامتثال',
      workflowSub:
        'توثيق آلي دقيق لمراحل الفحص الميداني والتدقيق الجنائي الرقمي عبر الطرفيات.',
      stepsTitle: 'مراحل الاستجابة',
      stepsDesc:
        '١) مطابقة خط الأساس ← ٢) رصد الانحراف السلوكي ← ٣) استخلاص السبب والعزل ← ٤) استعادة المسار الآمن.',
      toolsTitle: 'مكونات المحرك',
      toolsDesc:
        'كاشف INT8 مضغوط يراقب 20 مؤشراً سلوكياً منتقى من 43 ميزة، مع مفسّر LIME لحظي في < 100 ms.',
      eventLogTitle: 'سجل الحوادث والامتثال',
      eventLogDesc:
        'توثيق زمني معتمد يسجل معرّف الأصل، مستوى الخطورة، زمن التفسير بالملي ثانية، وإجراء الاحتواء.',
      eventLogLink: 'فتح سجل الامتثال',
      handlersTitle: 'مسار التنفيذ اللحظي',
      handlersDesc:
        'أربع وحدات متسلسلة تحت 100 مللي ثانية: التقاط التدفق ← قياس الانحراف ← الإسناد السببي ← قفل العزل.',
    },
    simulateCta: 'محاكاة هجوم',
    switchLangLabel: 'English',
    themeLight: 'المظهر الفاتح',
    themeDark: 'المظهر الداكن',
    toolbar: {
      demoScenario: 'السيناريو',
      scenarios: {
        normal: 'تشغيل آمن',
        zeroDay: 'رصد شذوذ سلوكي حرج',
        isolated: 'احتواء وعزل استباقي',
      },
      edgeTarget: 'الجهاز المستهدف',
      autoIsolate: 'عزل استباقي تلقائي',
      on: 'مفعّل',
      off: 'معطّل',
      pauseStream: 'إيقاف البث',
      startStream: 'استئناف البث',
      resetEnv: 'إعادة ضبط',
      simulatedEngine: 'عرض تفاعلي مباشر',
      fastApiLive: 'خادم خارجي',
    },
    alertBanner: {
      titlePrefix: 'رصد شذوذ سلوكي حرج في',
      zeroDayTag: 'تهديد صفري اليوم (Zero-Day)',
      anomalyScore: 'مؤشر الخطورة السلوكية',
      recallLabel: 'دقة الرصد',
      xaiSpeedLabel: 'زمن التحليل التفسيري',
      vsBaseline: 'بدلاً من 170–223 مللي ثانية سابقاً',
      inspectXai: 'تحليل السبب الجذري (XAI)',
      isolateNow: 'احتواء فوري وعزل الطرفية المصابة',
    },
    topology: {
      title: 'خريطة المراقبة الأمنية لمدينة الرياض',
      subtitle: 'اضغط على أي طرفية في كافد، برج المملكة، برج الفيصلية، قطار الرياض، البوابات الإلكترونية، أو طريق أبو بكر الصديق لمعاينة القياسات الحية.',
      cityBadge: 'الرياض · شبكة الحافة السيادية',
      normalLink: 'تشغيل آمن',
      alertLink: 'شذوذ سلوكي حرج',
      isolatedLink: 'معزول استباقياً',
      zoneKafd: 'المالية / كافد (KAFD)',
      zoneAbuBakr: 'طريق أبو بكر الصديق',
      zoneMetro: 'المترو / قطار الرياض',
      zoneGates: 'بوابات إلكترونية ومعالم الرياض',
      arteryKingFahd: 'طريق الملك فهد',
      arteryAbuBakr: 'طريق أبو بكر الصديق',
      arteryMetroLine: 'مسار قطار الرياض',
      isolatedBadge: 'معزول استباقياً',
      anomalyBadge: 'حرج',
      activeIncident: 'الحادث النشط:',
      tailoredScenario: 'سيناريو متاح للاختبار:',
      simulatePrefix: 'محاكاة:',
      isolateNode: 'احتواء فوري وعزل الطرفية المصابة',
      restoreNode: 'استعادة التشغيل الآمن',
      statusNormal: '● تشغيل آمن',
      statusAlert: '▲ شذوذ سلوكي حرج',
      statusIsolated: '■ معزول استباقياً',
      statusHub: '● المركز الرئيسي نشط',
      allNormalBanner: 'جميع المواقع والطرفيات الـ 24 في مدينة الرياض تعمل ضمن النطاق الآمن',
      alertActiveBanner: 'رصد شذوذ سلوكي حرج في',
      isolatedActiveBanner: 'احتواء فوري وعزل استباقي للطرفية المصابة:',
      zoomIn: 'تكبير الخريطة',
      zoomOut: 'تصغير الخريطة',
      resetView: 'إعادة ضبط العرض',
      zoneDevicesTitle: 'الطرفيات المتصلة في المنطقة المحددة',
      zoneDevicesSub: 'يمكن تنفيذ عزل استباقي لأي طرفية مصابة دون التأثير على استمرارية باقي الشبكة.',
      showAllZones: 'كل المناطق',
      isolateThisDevice: 'احتواء وعزل هذه الطرفية',
      resetDemoAll: 'إعادة ضبط العرض',
      sub100Badge: '< 100 مللي ثانية',
      resolvedMessage: 'تم تحييد التهديد واستعادة التشغيل الآمن خلال أقل من 100 مللي ثانية',
      mapOnlyMode: 'الخريطة فقط',
      exitMapOnly: 'إغلاق الخريطة الكاملة',
      escHint: 'ESC',
    },
    incident: {
      redAlertTitlePrefix: 'رصد شذوذ سلوكي حرج —',
      locationLabel: 'المنطقة والقطاع المستهدف',
      deviceLabel: 'الطرفية المصابة',
      autoCycleRunning: 'الاستجابة الاستباقية نشطة: رصد شذوذ حرج ← احتواء وعزل فوري ← استعادة التشغيل الآمن (< 100 ms)',
      autoCycleDone: 'تم تحييد التهديد واستعادة التشغيل الآمن خلال أقل من 100 مللي ثانية',
      stageDetected: '١. رصد شذوذ سلوكي حرج',
      stageIsolated: '٢. احتواء فوري وعزل استباقي (< 100 ms)',
      stageRestored: '٣. تحييد التهديد واستعادة التشغيل الآمن',
      reportTitle: 'ملخص الاستجابة التنفيذي — تحليل مُرقاب واحتواء التهديد',
      reportSub: 'توصيف موجز لنقطة الاستهداف، مسار الهجوم والسبب الجذري، وإتمام التحييد خلال أقل من 100 مللي ثانية.',
      howOccurredLabel: 'تحليل السبب الجذري ومسار الهجوم',
      xaiIndicatorsLabel: 'المؤشرات السلوكية الحاسمة (XAI)',
      responseSummaryLabel: 'قرار مُرقاب والاستجابة الاستباقية',
      responseSummaryText:
        'رصد مُرقاب شذوذاً سلوكياً حرجاً على الحافة خلال 88 مللي ثانية، ونفّذ احتواءً فورياً وعزلاً استباقياً للطرفية المصابة لقطع مسار الامتداد الجانبي، ثم أتمّ تحييد التهديد واستعادة التشغيل الآمن خلال أقل من 100 مللي ثانية.',
      dismissReport: 'إغلاق التقرير',
      under100Label: 'تحييد واستعادة في < 100 مللي ثانية',
    },
    fleet: {
      title: 'حالة الطرفيات والأصول الحرجة في الرياض',
      monitoredNodes: 'طرفيات مراقبة',
      allEnterprises: 'كل مواقع الرياض',
      enterprises: {
        'abu-bakr': 'طريق أبو بكر الصديق',
        metro: 'قطار الرياض',
        kafd: 'المالية / كافد (KAFD)',
        sabic: 'سابك · قرطبة',
        'aramco-energy': 'أرامكو السعودية · التخصصي',
        healthcare: 'مستشفى د. سليمان الحبيب',
        'riyadh-gates': 'المعالم والبوابات والقطاعات',
      },
      alertWord: 'حرج',
      isolatedWord: 'معزول',
      inspecting: 'محدد حالياً',
      testAttack: 'تجربة تهديد',
      isolate: 'احتواء وعزل',
      restoreAccess: 'استعادة التشغيل الآمن',
      featuresBadge: '20 مؤشراً سلوكياً',
    },
    chart: {
      title: 'مؤشر النشاط الشبكي اللحظي',
      streaming: 'مباشر',
      paused: 'متوقف',
      focusedNode: 'الطرفية',
      asaeError: 'مؤشر الانحراف السلوكي',
      packetRate: 'معدل تدفّق الحزم',
      byteEntropy: 'عشوائية الحمولة (Entropy)',
      currentLabel: 'الحالي',
      anomalyScore: 'مؤشر الخطورة',
      xaiLatency: 'سرعة التفسير',
      sampleTime: 'الوقت',
      threshold: 'عتبة الإنذار الحرج (0.35)',
    },
    xai: {
      cardEyebrow: 'التحليل التفسيري للذكاء الاصطناعي (XAI)',
      title: 'الحالة الأمنية وتحليل السبب الجذري',
      normalDecision: 'تشغيل آمن ومستقر',
      intrusionDecision: 'رصد شذوذ سلوكي حرج (Zero-Day)',
      zeroDayTag: 'تهديد صفري اليوم',
      isolatedDecision: 'احتواء فوري وعزل استباقي للطرفية',
      nodeLabel: 'الطرفية',
      latencyLabel: 'سرعة التفسير',
      latencyUnit: 'مللي ثانية',
      latencyTarget: 'تحت عتبة 100 مللي ثانية',
      faithfulnessLabel: 'دقة التفسير السببي',
      recallLabel: 'دقة الرصد',
      robustnessLabel: 'ثبات التفسير',
      robustHigh: 'مرتفع',
      robustMod: 'متوسط',
      topFeaturesTitle: 'المؤشرات السلوكية المفسّرة للقرار',
      topFeaturesSub:
        'عند رصد شذوذ سلوكي حرج، تحدّد الأشرطة الحمراء العوامل المسببة للإنذار بدقة. وفي الوضع الآمن تؤكد الأشرطة الخضراء مطابقة خط الأساس.',
      showAll20: 'عرض جميع المؤشرات الـ 20',
      showTop5: 'الاكتفاء بأهم 5 مؤشرات',
      intrusionDriver: 'مؤشر شذوذ حرج',
      normalSupport: 'ضمن خط الأساس الآمن',
      perturbedMarker: 'بعد اختبار الثبات',
      viewAuditLog: 'سجل الحوادث الأمني',
      viewBenchmark: 'المقارنة والتفاصيل التقنية',
      isolateNow: 'احتواء فوري وعزل الطرفية المصابة',
      isolateSubtext: 'قطع مسار الهجوم وعزل الطرفية استباقياً لحماية باقي الشبكة',
      restoreDevice: 'استعادة التشغيل الآمن',
      technicalDrawerTitle: 'اختبار ثبات التفسير والرسم البياني المباشر',
      technicalDrawerSub: 'أضف تشويشاً بسيطاً للتأكد من ثبات المؤشرات المفسّرة للسبب الجذري.',
      noiseLabel: 'نسبة التشويش:',
      baselineWord: 'خط الأساس',
      selectPrompt: 'اختر أي طرفية من الخريطة أو القائمة لمعاينة حالتها وتحليل السبب الجذري.',
      liveSignalDrawer: 'الرسم البياني لنشاط الشبكة',
    },
    diagram: {
      title: 'ضغط النموذج وتسريعه على أجهزة الحافة',
      subtitlePrefix: 'اضغط على أي خطوة لمعرفة كيف يحقق ضغط النظام سرعة توضيح',
      subtitleMid: 'وحجماً أصغر بنسبة',
      subtitleEnd: 'على أجهزة الحافة.',
    },
    audit: {
      title: 'سجل الأحداث وأسباب القرارات',
      subtitle: 'توثيق واضح لما حدث، ومتى، ولماذا اشتُبه في النشاط، ومتى تم العزل وإعادة المسار الطبيعي.',
      exportCsv: 'تصدير CSV',
      searchPlaceholder: 'ابحث باسم الجهاز أو العنوان أو السبب...',
      allEvents: 'كل الأحداث',
      detections: 'التنبيهات',
      manualIsolation: 'عزل يدوي',
      autoIsolation: 'عزل تلقائي',
      restored: 'إعادة اتصال',
      empty: 'لا توجد نتائج مطابقة للبحث.',
      colTime: 'الوقت (UTC)',
      colNode: 'الجهاز',
      colAction: 'الإجراء',
      colScore: 'الخطورة',
      colLatency: 'سرعة التوضيح',
      colRationale: 'سبب التنبيه والتفاصيل',
    },
    benchmark: {
      title: 'التفاصيل التقنية والمقارنة: ضغط النموذج وتسريعه (XAI)',
      piLabel: 'Raspberry Pi 4B',
      jetsonLabel: 'NVIDIA Jetson Nano',
      quantizedLabel: 'بعد الضغط والتسريع (INT8)',
      baselineLabel: 'النموذج التقليدي (FP32)',
      beforeAfterTitle: 'مقارنة واضحة: قبل وبعد ضغط النموذج وتسريعه',
      beforeAfterSub: 'كيف يحقق التكميم المزدوج تفسيراً لحظياً تحت 100 مللي ثانية وحجماً أصغر بـ 74%.',
      speedCompareTitle: 'سرعة التوضيح',
      sizeCompareTitle: 'حجم النموذج في الذاكرة',
      afterTag: 'بعد الضغط والتسريع',
      beforeTag: 'النموذج التقليدي قبل الضغط',
      speedGoalNote: 'يجتاز حد الاستجابة الفورية (< 100 مللي ثانية) وأسرع من 170–223 مللي ثانية',
      sizeGoalNote: 'تقليص الحجم بنسبة 74% يناسب ذاكرة أجهزة الحافة المحدودة',
      breakdownTitle: 'زمن الاستجابة في كل مرحلة',
      breakdownSub: 'تسريع نموذج الكشف مع حلقة التفسير يحافظ على زمن التوضيح تحت 100 مللي ثانية.',
      totalLabel: 'الإجمالي',
      compressionTitle: 'اختصار الإشارات من 43 إلى أهم 20 إشارة',
      compressionSub: 'تقنية ASAE مع L1 تستبعد 23 إشارة مكررة أو غير مؤثرة.',
      calibrationNote: 'يحافظ ضغط النموذج وتسريعه على دقة رصد 97.35% بفارق 0.20% فقط عن النموذج الأصلي.',
      catalogTitle: 'الإشارات الشبكية الـ 20 المعتمدة',
      catalogSub: 'الشرح الواضح لكل إشارة اعتمدها النظام في مراقبة الأجهزة.',
      all20: 'جميع الإشارات (20)',
      colFeature: 'اسم الإشارة',
      colKey: 'المعرّف',
      colCategory: 'الفئة',
      colBaseline: 'المعدل الطبيعي',
      colImportance: 'الأهمية',
      colMeaning: 'المعنى الواضح',
    },
    adapter: {
      title: 'ربط الواجهة بالخادم الخلفي (Python FastAPI)',
      subtitle: 'بدّل بسهولة بين المحاكاة المدمجة وخادم بايثون فعلي يعمل على Raspberry Pi أو Jetson Nano.',
      simMode: 'المحاكاة المدمجة',
      apiMode: 'خادم FastAPI فعلي',
      urlLabel: 'عنوان خادم الحافة',
      tokenLabel: 'رمز التحقق الاختياري',
      tokenPlaceholder: 'اختياري',
      testBtn: 'اختبار الاتصال',
      testingBtn: 'جاري الفحص...',
      activeAdapterLabel: 'المصدر النشط:',
      simAdapterName: 'محوّل المحاكاة المدمج',
      apiAdapterName: 'محوّل FastAPI الفعلي',
      payloadPreview: 'نموذج مخرجات المحوّل (JSON)',
      contractTitle: 'مسارات الربط البرمجي (REST API)',
      contractSub: 'مسارات بايثون المطلوبة لتزويد الواجهة بالقراءات الحية.',
      colMethod: 'الطريقة',
      colPath: 'المسار',
      colFrontendCall: 'الدالة في الواجهة',
      colBehavior: 'الوظيفة',
      connectedMsg: 'تم الاتصال بنجاح بالخادم الخارجي على:',
      fallbackMsg: 'الخادم الخارجي غير مهيأ أو غير متاح حالياً — تم التحويل تلقائياً إلى المحاكاة المحلية السريعة (< 100 مللي ثانية).',
      sidebarTitle: 'ربط خادم خارجي (API URL) — اختياري',
      sidebarPlaceholder: 'https://your-api.example.com',
      sidebarApplyBtn: 'اتصال',
      sidebarLocalBtn: 'محلي',
      sidebarTesting: 'فحص...',
      sidebarStatusLocal: 'محاكاة محلية سريعة (< 100 ms)',
      sidebarStatusRemote: 'متصل بالخادم الخارجي',
      sidebarStatusFallback: 'تعذر الخادم — التراجع التلقائي للمحاكاة المحلية',
    },
  },
};
