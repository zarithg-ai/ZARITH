import {
  AppSettings,
  DraftItem,
  LabAssignment,
  LabSubmission,
  MqttScenarioPreset,
  QuestionItem,
  StudentQuizQuestion,
  StudioBlock,
  StudioVersion,
} from '../types';

export const ASSETS = {
  lecturerAvatar: '/src/assets/images/lecturer_aisyah_1796702657152.jpg',
  studentAvatar: '/src/assets/images/student_haziq_1796702658034.jpg',
  mqttScreenshot: '/src/assets/images/mqtt_telemetry_preview_1796702657258.jpg',
};

export const INITIAL_DRAFTS: DraftItem[] = [
  {
    id: 'draft-1',
    title: 'Lesson Plan: Topic 3.2',
    subtitle: 'HTTP/REST vs CoAP • 2-Hour Lecture',
    status: 'pending',
    topicId: 'Topic 3.4: CoAP & Lightweight REST',
  },
  {
    id: 'draft-2',
    title: 'Lecture Slides: Topic 3.2',
    subtitle: '24 Slides • Includes Mermaid Sequence',
    status: 'pending',
    topicId: 'Topic 3.3: MQTT Fundamentals',
  },
  {
    id: 'draft-3',
    title: 'Formative Quiz: Week 8',
    subtitle: '10 MCQs • Bloom: Understand & Apply',
    status: 'pending',
    topicId: 'Topic 3.3: MQTT Fundamentals',
  },
];

export const INITIAL_STUDIO_BLOCKS: StudioBlock[] = [
  {
    id: 'slide-1',
    label: 'SLIDE 1',
    title: 'MQTT Publish-Subscribe Architecture',
    bloom: 'Understand',
    html: `<p><strong>Core Concept:</strong> MQTT decouples message producers (<em>Publishers</em>) from consumers (<em>Subscribers</em>) through a central <strong>Broker</strong> over TCP/IP (ports 1883 unencrypted, 8883 TLS).</p><p class="mt-2"><strong>Palm-Oil Estate Context:</strong> Soil moisture nodes in Block A publish telemetry to <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/blokA/kelembapan</code> without needing to know the IP address of the estate dashboard.</p>`,
  },
  {
    id: 'slide-2',
    label: 'SLIDE 2',
    title: 'QoS Levels (0, 1, 2) & Estate Telemetry',
    bloom: 'Analyse',
    html: `<ul class="list-disc pl-5 space-y-1.5"><li><strong>QoS 0 (At most once):</strong> Fire-and-forget. Ideal for frequent ambient temperature readings where occasional packet loss is acceptable.</li><li><strong>QoS 1 (At least once):</strong> Uses <code class="px-1 rounded bg-surface-container font-mono text-xs">PUBACK</code>. Recommended for automated irrigation valve triggers.</li><li><strong>QoS 2 (Exactly once):</strong> 4-part handshake (<code class="px-1 rounded bg-surface-container font-mono text-xs">PUBREC/PUBREL/PUBCOMP</code>) for critical billing or chemical dosing logs.</li></ul>`,
  },
  {
    id: 'slide-3',
    label: 'SLIDE 3',
    title: 'Topic Wildcards (+, #) & BM Glossary',
    bloom: 'Apply',
    html: `<p><strong>Single-level (+):</strong> <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/+/kelembapan</code> matches all blocks.</p><p class="mt-1.5"><strong>Multi-level (#):</strong> <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/blokA/#</code> subscribes to all sensors under Block A.</p><p class="mt-2 pt-2 border-t border-outline-variant/30 text-on-surface-variant"><strong>Glosari BM:</strong> <em>Broker</em> = Perantara Mesej • <em>Publish</em> = Terbit • <em>Subscribe</em> = Langgan.</p>`,
  },
];

export const INITIAL_STUDIO_VERSIONS: StudioVersion[] = [
  {
    id: 'v3',
    version: 'v3 Draft',
    label: 'AI Refined • Just now',
    timestamp: 'Just now',
    blocks: INITIAL_STUDIO_BLOCKS,
    isActive: true,
  },
  {
    id: 'v2',
    version: 'v2',
    label: 'Added Palm-Oil Context • 12m ago',
    timestamp: '12m ago',
    blocks: INITIAL_STUDIO_BLOCKS.map((b, i) =>
      i === 0
        ? {
            ...b,
            html: `<p><strong>Core Concept:</strong> MQTT uses a central <strong>Broker</strong> over TCP/IP (ports 1883/8883) to connect field sensors with monitoring clients.</p><p class="mt-2"><strong>Malaysian Estate Example:</strong> Palm-oil soil nodes publish to <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/blokA/kelembapan</code>.</p>`,
          }
        : b
    ),
  },
  {
    id: 'v1',
    version: 'v1',
    label: 'Initial Generation • 25m ago',
    timestamp: '25m ago',
    blocks: INITIAL_STUDIO_BLOCKS.map((b, i) =>
      i === 2
        ? {
            ...b,
            html: `<p><strong>Single-level (+):</strong> Matches one topic hierarchy level.</p><p class="mt-1.5"><strong>Multi-level (#):</strong> Matches all remaining sub-levels.</p>`,
          }
        : b
    ),
  },
];

export const INITIAL_QUESTIONS: QuestionItem[] = [
  {
    id: 'q-1',
    topic: 'Topic 2.5',
    topicLabel: 'Topic 2.5 • IPv4 Subnetting',
    bloom: 'Apply',
    clo: 'CLO3',
    difficulty: 4,
    type: 'Numerical / Short Answer',
    prompt:
      'An IoT gateway is assigned the IPv4 address 192.168.10.77/26. Calculate the network address, broadcast address, and usable host range for this subnet.',
    reviewed: true,
    answerHint: 'Network: 192.168.10.64 | Broadcast: 192.168.10.127 | Usable: .65 – .126',
  },
  {
    id: 'q-2',
    topic: 'Topic 3.3',
    topicLabel: 'Topic 3.3 • MQTT Fundamentals',
    bloom: 'Analyse',
    clo: 'CLO4',
    difficulty: 5,
    type: 'Structured Essay',
    prompt:
      'In an industrial telemetry deployment using MQTT QoS 2 (Exactly Once), explain why the 4-step handshake (PUBLISH → PUBREC → PUBREL → PUBCOMP) prevents duplicate billing events compared to QoS 1.',
    reviewed: true,
    answerHint:
      'Both sender and broker store packet IDs and separate payload delivery (PUBLISH/PUBREC) from release confirmation (PUBREL/PUBCOMP).',
  },
  {
    id: 'q-3',
    topic: 'Module 1',
    topicLabel: 'Topic 1.2 • HTTP/HTTPS & RESTful IoT',
    bloom: 'Understand',
    clo: 'CLO2',
    difficulty: 2,
    type: 'Multiple Choice (4 Options)',
    prompt:
      'When an IoT sensor node sends a POST /api/v1/readings request with an expired bearer token, which HTTP status code should the cloud API return?',
    reviewed: true,
    answerHint: '401 Unauthorized',
  },
  {
    id: 'q-4',
    topic: 'Topic 3.3',
    topicLabel: 'Topic 3.3 • MQTT Fundamentals',
    bloom: 'Apply',
    clo: 'CLO4',
    difficulty: 3,
    type: 'Multiple Choice (4 Options)',
    prompt:
      'Which wildcard subscription string allows an estate dashboard to receive moisture readings from every block (e.g. ladang/blokA/kelembapan, ladang/blokB/kelembapan)?',
    reviewed: true,
    answerHint: 'ladang/+/kelembapan',
  },
  {
    id: 'q-5',
    topic: 'Module 2',
    topicLabel: 'Topic 2.6 • 6LoWPAN & IPv6 Addressing',
    bloom: 'Understand',
    clo: 'CLO4',
    difficulty: 3,
    type: 'Short Answer',
    prompt:
      'Why does 6LoWPAN perform IPv6 header compression before transmitting telemetry frames over IEEE 802.15.4 links?',
    reviewed: true,
    answerHint: 'IEEE 802.15.4 max frame size is 127 bytes, whereas a standard IPv6 header alone is 40 bytes.',
  },
  {
    id: 'q-6',
    topic: 'Module 3',
    topicLabel: 'Topic 3.4 • CoAP & Constrained REST',
    bloom: 'Analyse',
    clo: 'CLO5',
    difficulty: 4,
    type: 'Structured Comparison',
    prompt:
      'Compare MQTT over TCP and CoAP over UDP for battery-powered flood water-level sensors operating over NB-IoT in rural Pahang.',
    reviewed: false,
    answerHint: 'CoAP reduces connection overhead via UDP and 4-byte headers; MQTT excels at persistent pub/sub fan-out.',
  },
];

export const INITIAL_LABS: LabAssignment[] = [
  {
    id: 'lab-4',
    title: 'Lab 4: MQTT QoS 2 & Network Drop Simulation',
    description:
      'Configure an ESP32 publisher and Mosquitto broker under 15% packet loss, then verify four-way handshake delivery guarantees.',
    module: 'Module 3: MQTT & CoAP',
    clo: 'CLO4',
    bloom: 'Apply (C3)',
    dueDate: 'Due: 24 Oct, 11:59 PM',
    submittedCount: 34,
    totalStudents: 42,
    pendingReview: 8,
    status: 'Active',
    simulatorBased: true,
    progressColor: 'bg-primary-container',
  },
  {
    id: 'lab-3',
    title: 'Lab 3: IPv4 VLSM Subnetting for Smart Farm',
    description:
      'Design an efficient VLSM addressing plan for 4 agricultural zones (soil nodes, LoRaWAN gateways, CCTV, and edge server).',
    module: 'Module 2: IPv4 & Subnetting',
    clo: 'CLO2',
    bloom: 'Analyse (C4)',
    dueDate: 'Due: 17 Oct, 11:59 PM',
    submittedCount: 40,
    totalStudents: 42,
    pendingReview: 2,
    status: 'Pending Review',
    simulatorBased: false,
    progressColor: 'bg-secondary',
  },
  {
    id: 'mini-project',
    title: 'Mini-Project: Sensor to Cloud Dashboard',
    description:
      'Build an end-to-end telemetry pipeline from DHT22/MQ-135 sensors via MQTT TLS to a real-time cloud dashboard with alert thresholds.',
    module: 'Module 3: MQTT & CoAP',
    clo: 'CLO3 & CLO5',
    bloom: 'Create (C6)',
    dueDate: 'Due: 07 Nov, 11:59 PM',
    submittedCount: 12,
    totalStudents: 42,
    pendingReview: 4,
    status: 'Upcoming',
    simulatorBased: false,
    progressColor: 'bg-bloom-understand',
  },
];

export const INITIAL_SUBMISSIONS: LabSubmission[] = [
  {
    id: 'sub-haziq',
    labId: 'lab-4',
    studentName: 'Haziq bin Ahmad',
    studentInitials: 'HA',
    studentId: '52213124089',
    status: 'Pending Review',
    simulatorPreset: 'MQTT Broker Preset: Farm Sensors',
    capturedAt: 'Captured 23 Oct, 09:42 PM',
    screenshotUrl: ASSETS.mqttScreenshot,
    rubric: [
      { name: 'Protocol Configuration', score: 9, maxScore: 10 },
      { name: 'QoS Analysis', score: 10, maxScore: 10 },
      { name: 'Troubleshooting', score: 8, maxScore: 10 },
    ],
    aiFeedback:
      'Strong verification of the MQTT QoS 2 four-way handshake (PUBLISH, PUBREC, PUBREL, PUBCOMP) under 15% simulated packet loss. Consider documenting broker keep-alive timeout tuning in your troubleshooting notes.',
  },
  {
    id: 'sub-nurul',
    labId: 'lab-4',
    studentName: 'Nurul Izzah binti Zulkifli',
    studentInitials: 'NI',
    studentId: '52213124104',
    status: 'Pending Review',
    simulatorPreset: 'MQTT Broker Preset: Industrial PLC with LWT',
    capturedAt: 'Captured 23 Oct, 10:15 PM',
    screenshotUrl: ASSETS.mqttScreenshot,
    rubric: [
      { name: 'Protocol Configuration', score: 8, maxScore: 10 },
      { name: 'QoS Analysis', score: 8, maxScore: 10 },
      { name: 'Troubleshooting', score: 7, maxScore: 10 },
    ],
    aiFeedback:
      'Good demonstration of LWT alerts and retained messages. Ensure you compare DUP=1 flag behaviour during PUBREC timeout in Section 3 of your lab report.',
  },
  {
    id: 'sub-amirul',
    labId: 'lab-3',
    studentName: 'Amirul Hakim bin Roslan',
    studentInitials: 'AH',
    studentId: '52213124052',
    status: 'Pending Review',
    simulatorPreset: 'VLSM Subnetting Matrix: 4 Zones',
    capturedAt: 'Captured 16 Oct, 08:11 PM',
    screenshotUrl: ASSETS.mqttScreenshot,
    rubric: [
      { name: 'Subnet Allocation', score: 9, maxScore: 10 },
      { name: 'CIDR Efficiency', score: 7, maxScore: 10 },
      { name: 'Gateway Routing', score: 8, maxScore: 10 },
    ],
    aiFeedback:
      'Correct network and broadcast boundaries for the soil node /26 subnet. Double-check the point-to-point /30 link allocation between the LoRaWAN gateway and edge router.',
  },
];

export const MQTT_PRESETS: MqttScenarioPreset[] = [
  {
    id: 'farm-drop',
    name: 'Farm Sensors with Network Drop',
    qos: 2,
    retained: true,
    lwt: true,
    networkDrop: false,
    publisherName: 'PalmOil_SoilSensor_01',
    topic: 'ladang/blokA/kelembapan',
    payload: '{"moisture": 68.4, "unit": "%", "qos": 2}',
  },
  {
    id: 'smart-home',
    name: 'Smart Home Telemetry (QoS 0)',
    qos: 0,
    retained: false,
    lwt: false,
    networkDrop: false,
    publisherName: 'Home_TempSensor_04',
    topic: 'rumah/ruangtamu/suhu',
    payload: '{"temp": 26.8, "unit": "C", "qos": 0}',
  },
  {
    id: 'industrial-lwt',
    name: 'Industrial PLC with LWT Alert',
    qos: 1,
    retained: true,
    lwt: true,
    networkDrop: false,
    publisherName: 'Factory_PLC_Gate02',
    topic: 'kilang/line2/status',
    payload: '{"pressure_bar": 4.2, "alarm": false, "qos": 1}',
  },
];

export const STUDENT_QUIZ_QUESTIONS: StudentQuizQuestion[] = [
  {
    id: 'sq-4',
    prompt: 'What happens when MQTT QoS 2 loses a PUBREC packet?',
    codeSnippet: 'PUBREC',
    options: [
      { id: 'A', label: 'A. The message is permanently discarded by the broker.', isCorrect: false },
      { id: 'B', label: 'B. The sender retransmits PUBLISH with DUP=1 until PUBREC is received.', isCorrect: true },
      { id: 'C', label: 'C. The connection is immediately closed by the client.', isCorrect: false },
      { id: 'D', label: 'D. QoS 2 automatically downgrades to QoS 0.', isCorrect: false },
    ],
    correctFeedback:
      'Correct! The broker retransmits or the sender resends PUBLISH (DUP=1) after timeout so no message is lost.',
    incorrectFeedback:
      'Not quite. In QoS 2, the sender stores the message and retransmits PUBLISH (DUP=1) until PUBREC arrives.',
  },
  {
    id: 'sq-5',
    prompt: 'Which MQTT topic wildcard matches telemetry from every block in ladang/<block>/kelembapan?',
    codeSnippet: 'ladang/+/kelembapan',
    options: [
      { id: 'A', label: 'A. Single-level wildcard (+)', isCorrect: true },
      { id: 'B', label: 'B. Multi-level wildcard (#) in the middle', isCorrect: false },
      { id: 'C', label: 'C. Asterisk (*) regular expression', isCorrect: false },
      { id: 'D', label: 'D. Question mark (?) glob', isCorrect: false },
    ],
    correctFeedback:
      'Spot on! The + wildcard matches exactly one hierarchy level, so ladang/+/kelembapan matches blokA, blokB, etc.',
    incorrectFeedback:
      'Not quite. In MQTT, + matches one single topic level, while # must only appear at the very end.',
  },
  {
    id: 'sq-6',
    prompt: 'Which TCP port is the standard IANA port for unencrypted MQTT vs MQTT over TLS?',
    codeSnippet: '1883 / 8883',
    options: [
      { id: 'A', label: 'A. 80 / 443', isCorrect: false },
      { id: 'B', label: 'B. 5683 / 5684', isCorrect: false },
      { id: 'C', label: 'C. 1883 / 8883', isCorrect: true },
      { id: 'D', label: 'D. 22 / 2222', isCorrect: false },
    ],
    correctFeedback:
      'Correct! Standard MQTT uses TCP port 1883, while encrypted MQTT over TLS uses port 8883.',
    incorrectFeedback:
      'Try again! 5683/5684 is CoAP over UDP. Standard MQTT uses 1883 (plain) and 8883 (TLS).',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  fullName: 'Dr. Aisyah binti Rahman',
  staffId: 'BMI-2019-042',
  timezone: 'MYT UTC+8 (Kuala Lumpur)',
  institution: 'UniKL British Malaysian Institute',
  programme: 'IoT / Computer Engineering Technology',
  languagePreference: 'English with Bahasa Malaysia Glossary',
  defaultTargetLevel: 'Bachelor',
  malaysianContextDefault: true,
  mandatoryAccuracyChecklist: true,
  autoSaveDrafts: true,
  themeMode: 'light',
  glassIntensity: 2,
  highContrast: false,
};
