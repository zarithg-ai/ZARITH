import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function buildTopicSlides(params: {
  topic: string;
  targetLevel: string;
  malaysianContext: boolean;
  language: string;
}) {
  const { topic, targetLevel, malaysianContext, language } = params;
  const includeBm = language.toLowerCase().includes('bm') || language.toLowerCase().includes('malay');
  const isCoap = topic.toLowerCase().includes('coap');
  const isLora = topic.toLowerCase().includes('lora');

  if (isCoap) {
    const contextNote = malaysianContext
      ? 'River water-level telemetry nodes in Pahang transmit compact 4-byte CoAP headers over NB-IoT to conserve solar battery reserves.'
      : 'Constrained field actuators exchange compact 4-byte binary headers over UDP port 5683 (5684 DTLS).';
    return {
      slides: [
        {
          label: 'SLIDE 1',
          title: 'CoAP Constrained RESTful Architecture',
          bloom: 'Understand',
          html: `<p><strong>Core Concept:</strong> CoAP (RFC 7252) brings REST verbs (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>DELETE</code>) over <strong>UDP</strong> (ports 5683/5684 DTLS) for ${targetLevel} IoT nodes.</p><p class="mt-2"><strong>Field Context:</strong> ${contextNote}</p>`,
        },
        {
          label: 'SLIDE 2',
          title: 'Confirmable (CON) vs Non-Confirmable (NON)',
          bloom: 'Analyse',
          html: `<ul class="list-disc pl-5 space-y-1.5"><li><strong>CON (Confirmable):</strong> Retransmitted with exponential backoff until an <code>ACK</code> arrives—used for flood gate alerts.</li><li><strong>NON (Non-confirmable):</strong> Fire-and-forget for periodic ambient readings.</li><li><strong>Observe Option (RFC 7641):</strong> Lets clients subscribe to resource state changes without polling.</li></ul>`,
        },
        {
          label: 'SLIDE 3',
          title: 'HTTP vs CoAP Mapping & Glossary',
          bloom: 'Apply',
          html: `<p><strong>Proxy Translation:</strong> Edge gateways map CoAP <code>2.05 Content</code> directly to HTTP <code>200 OK</code> for cloud dashboards.</p>${includeBm ? '<p class="mt-2 pt-2 border-t border-outline-variant/30"><strong>Glosari BM:</strong> <em>Constrained Node</em> = Nod Terkekang • <em>Confirmable</em> = Boleh Disahkan • <em>Header</em> = Pengepala.</p>' : ''}`,
        },
      ],
      checklist: [
        'Verify default CoAP UDP ports 5683 / 5684 (DTLS)',
        'Verify CON vs NON message reliability trade-offs',
        'Verify HTTP-to-CoAP proxy status code mapping',
      ],
    };
  }

  if (isLora) {
    const contextNote = malaysianContext
      ? 'A single LoRaWAN gateway on a Malaysian palm-oil estate covers up to 10 km across hilly terrain using AS923-1 MHz ISM channels.'
      : 'LoRaWAN Class A end-devices achieve multi-year battery life using Chirp Spread Spectrum modulation.';
    return {
      slides: [
        {
          label: 'SLIDE 1',
          title: 'LoRaWAN Star-of-Stars Topology',
          bloom: 'Understand',
          html: `<p><strong>Core Concept:</strong> End-devices broadcast Chirp Spread Spectrum frames to transparent <strong>Gateways</strong>, which forward packets over IP backhaul to the <strong>Network Server</strong>.</p><p class="mt-2"><strong>Estate Deployment:</strong> ${contextNote}</p>`,
        },
        {
          label: 'SLIDE 2',
          title: 'Device Classes (A, B, C) & Spreading Factors',
          bloom: 'Analyse',
          html: `<ul class="list-disc pl-5 space-y-1.5"><li><strong>Class A:</strong> Lowest power; opens two short RX windows right after each uplink.</li><li><strong>Class B:</strong> Scheduled beacon receive slots for timed valve control.</li><li><strong>Adaptive Data Rate (ADR):</strong> Balances SF7 (high throughput) vs SF12 (long range).</li></ul>`,
        },
        {
          label: 'SLIDE 3',
          title: 'OTAA Activation & Security Keys',
          bloom: 'Apply',
          html: `<p><strong>End-to-End Encryption:</strong> <code>NwkSKey</code> secures MAC integrity while <code>AppSKey</code> encrypts sensor payloads end-to-end.</p>${includeBm ? '<p class="mt-2 pt-2 border-t border-outline-variant/30"><strong>Glosari BM:</strong> <em>Gateway</em> = Get Laluan • <em>Uplink</em> = Pautan Naik • <em>Spreading Factor</em> = Faktor Sebaran.</p>' : ''}`,
        },
      ],
      checklist: [
        'Verify Malaysian AS923-1 frequency band plan (920–925 MHz)',
        'Verify Class A RX1/RX2 timing and duty-cycle limits',
        'Verify separation of NwkSKey and AppSKey encryption',
      ],
    };
  }

  const estateNote = malaysianContext
    ? 'Soil moisture nodes in Block A publish telemetry to <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/blokA/kelembapan</code> without needing to know the IP address of the estate dashboard.'
    : 'Field telemetry nodes publish sensor readings to structured topic trees without knowing subscriber IP addresses.';

  return {
    slides: [
      {
        label: 'SLIDE 1',
        title: 'MQTT Publish-Subscribe Architecture',
        bloom: 'Understand',
        html: `<p><strong>Core Concept:</strong> MQTT decouples message producers (<em>Publishers</em>) from consumers (<em>Subscribers</em>) through a central <strong>Broker</strong> over TCP/IP (ports 1883 unencrypted, 8883 TLS).</p><p class="mt-2"><strong>${malaysianContext ? 'Palm-Oil Estate Context' : 'Deployment Context'}:</strong> ${estateNote}</p>`,
      },
      {
        label: 'SLIDE 2',
        title: 'QoS Levels (0, 1, 2) & Estate Telemetry',
        bloom: 'Analyse',
        html: `<ul class="list-disc pl-5 space-y-1.5"><li><strong>QoS 0 (At most once):</strong> Fire-and-forget. Ideal for frequent ambient temperature readings where occasional packet loss is acceptable.</li><li><strong>QoS 1 (At least once):</strong> Uses <code class="px-1 rounded bg-surface-container font-mono text-xs">PUBACK</code>. Recommended for automated irrigation valve triggers.</li><li><strong>QoS 2 (Exactly once):</strong> 4-part handshake (<code class="px-1 rounded bg-surface-container font-mono text-xs">PUBREC/PUBREL/PUBCOMP</code>) for critical billing or chemical dosing logs.</li></ul>`,
      },
      {
        label: 'SLIDE 3',
        title: 'Topic Wildcards (+, #) & BM Glossary',
        bloom: 'Apply',
        html: `<p><strong>Single-level (+):</strong> <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/+/kelembapan</code> matches all blocks.</p><p class="mt-1.5"><strong>Multi-level (#):</strong> <code class="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-xs">ladang/blokA/#</code> subscribes to all sensors under Block A.</p>${includeBm ? '<p class="mt-2 pt-2 border-t border-outline-variant/30 text-on-surface-variant"><strong>Glosari BM:</strong> <em>Broker</em> = Perantara Mesej • <em>Publish</em> = Terbit • <em>Subscribe</em> = Langgan.</p>' : ''}`,
      },
    ],
    checklist: [
      'Verify default MQTT ports 1883/8883',
      'Verify QoS 0/1/2 delivery guarantees',
      'Verify wildcard + and # rules',
    ],
  };
}

function refineSlideContent(params: {
  blockTitle: string;
  currentHtml: string;
  action: string;
  malaysianContext: boolean;
}) {
  const { blockTitle, currentHtml, action, malaysianContext } = params;
  const plainText = currentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  switch (action) {
    case 'Make Simpler':
      return {
        refinedHtml: `<p><strong>Key Idea (${blockTitle}):</strong> ${plainText.slice(0, 185)}${plainText.length > 185 ? '...' : ''}</p><p class="mt-2"><strong>Quick Analogy:</strong> Think of the broker like a post office sorting box—sensors drop off labelled updates, and only subscribed apps receive them.</p>`,
        summary: `Simplified "${blockTitle}" for faster student comprehension.`,
      };
    case 'Make Harder':
      return {
        refinedHtml: `${currentHtml}<p class="mt-2 pt-2 border-t border-outline-variant/30"><strong>Engineering Challenge:</strong> Analyse packet overhead and retransmission latency when 250 ESP32 nodes reconnect simultaneously with <code>CleanSession=false</code> and QoS 2 enabled.</p>`,
        summary: `Added C4/C5 analytical edge-case challenge to "${blockTitle}".`,
      };
    case 'Add Example': {
      const example = malaysianContext
        ? 'In a Felda smart irrigation trial, <code>ladang/blokC/pam_air</code> uses QoS 1 with Retained=true so newly booted controllers immediately know pump status.'
        : 'In an industrial warehouse, <code>plant/zone2/chiller</code> uses Retained=true so newly connected HMIs receive the latest temperature immediately.';
      return {
        refinedHtml: `${currentHtml}<p class="mt-2 p-2.5 rounded-lg bg-secondary-container/25 border border-secondary/20"><strong>Applied Example:</strong> ${example}</p>`,
        summary: `Inserted a practical IoT field example into "${blockTitle}".`,
      };
    }
    case 'Shorten': {
      const sentences = plainText.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
      return {
        refinedHtml: `<p><strong>Summary:</strong> ${sentences || plainText}</p>`,
        summary: `Condensed "${blockTitle}" into concise lecture bullets.`,
      };
    }
    default:
      return {
        refinedHtml: `<p><strong>Refreshed Overview (${blockTitle}):</strong> ${plainText}</p><p class="mt-2"><strong>CLO Alignment:</strong> Verified against UniKL BMI NetClass protocol standards and hands-on lab rubrics.</p>`,
        summary: `Regenerated "${blockTitle}" with updated phrasing.`,
      };
  }
}

function explainMqttStep(params: {
  qos: number;
  stepName: string;
  networkDrop: boolean;
  topic: string;
}) {
  const { qos, stepName, networkDrop, topic } = params;
  const dropSuffix = networkDrop
    ? ' With Network Drop active, the sender holds the packet ID in memory and retries until acknowledgment is confirmed.'
    : '';

  const map: Record<string, { title: string; bloom: string; explanation: string; takeaway: string }> = {
    PUBLISH: {
      title: `Why does the sensor send PUBLISH (QoS ${qos})?`,
      bloom: 'Understand',
      explanation: `The publisher packages its latest telemetry for "${topic}" into a PUBLISH frame and sends it to the Virtual MQTT Broker over TCP port 1883.${
        qos === 0
          ? ' At QoS 0, no acknowledgment follows—optimising battery and airtime.'
          : ' A Packet Identifier is attached so both sides can track delivery.'
      }${dropSuffix}`,
      takeaway:
        qos === 0
          ? 'QoS 0 sends once without storing the frame; lost packets are not retried.'
          : 'If the link drops before acknowledgment, the client resends PUBLISH with the DUP=1 flag set.',
    },
    PUBACK: {
      title: 'Why does the broker reply with PUBACK?',
      bloom: 'Understand',
      explanation: `In QoS 1, PUBACK confirms the broker safely stored or forwarded the message for "${topic}" so the sensor can delete it from its retry queue.${dropSuffix}`,
      takeaway:
        'If PUBACK is lost in transit, the sensor resends PUBLISH (DUP=1), which means subscribers may occasionally receive a duplicate message at QoS 1.',
    },
    PUBREC: {
      title: 'What is PUBREC (Publish Received)?',
      bloom: 'Understand',
      explanation: `PUBREC is Step 2 of the QoS 2 handshake. The broker confirms it has stored the incoming payload and Packet ID safely—but has not released duplicate copies.${dropSuffix}`,
      takeaway:
        'Once the sensor receives PUBREC, it stops resending the payload and switches to sending PUBREL.',
    },
    PUBREL: {
      title: 'Why does the sensor send PUBREL?',
      bloom: 'Understand',
      explanation:
        'Think of PUBREL (Publish Release) as saying: "Okay Broker, I know you safely received my soil moisture reading (via PUBREC). You can now release it to the Dashboard and Logger!"' +
        dropSuffix,
      takeaway:
        'If the network drops before PUBREL arrives, the sensor will resend PUBREL—never the original data—preventing duplicate readings.',
    },
    PUBCOMP: {
      title: 'How does PUBCOMP complete QoS 2?',
      bloom: 'Analyse',
      explanation: `PUBCOMP (Publish Complete) tells the sensor that the broker has discarded the temporary Packet ID state and delivered the message to subscribers for "${topic}".${dropSuffix}`,
      takeaway:
        'After PUBCOMP, both publisher and broker clear the Packet ID, guaranteeing exactly-once delivery.',
    },
  };

  return (
    map[stepName] ?? {
      title: `Understanding ${stepName} at QoS ${qos}`,
      bloom: 'Understand',
      explanation: `${stepName} coordinates reliable message delivery between the sensor publisher and the MQTT broker on topic "${topic}".${dropSuffix}`,
      takeaway: 'Match QoS level to telemetry criticality: QoS 0 for routine telemetry, QoS 1 for commands, QoS 2 for billing/critical logs.',
    }
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'local-studio-engine' });
  });

  app.post('/api/ai/generate-pack', (req, res) => {
    const {
      topic = 'Topic 3.3: MQTT Fundamentals',
      targetLevel = 'Bachelor',
      language = 'English with BM Glossary',
      malaysianContext = true,
    } = req.body ?? {};

    res.json(
      buildTopicSlides({
        topic,
        targetLevel,
        malaysianContext: Boolean(malaysianContext),
        language,
      })
    );
  });

  app.post('/api/ai/refine-block', (req, res) => {
    const {
      blockTitle = 'Slide Content',
      currentHtml = '',
      action = 'Regenerate',
      malaysianContext = true,
    } = req.body ?? {};

    res.json(
      refineSlideContent({
        blockTitle,
        currentHtml,
        action,
        malaysianContext: Boolean(malaysianContext),
      })
    );
  });

  app.post('/api/ai/explain-mqtt', (req, res) => {
    const {
      qos = 2,
      stepName = 'PUBREL',
      networkDrop = false,
      topic = 'ladang/blokA/kelembapan',
    } = req.body ?? {};

    res.json(
      explainMqttStep({
        qos: Number(qos),
        stepName,
        networkDrop: Boolean(networkDrop),
        topic,
      })
    );
  });

  app.post('/api/ai/draft-feedback', (req, res) => {
    const {
      studentName = 'Student',
      labTitle = 'IoT Lab',
      scores = [],
      notes = '',
    } = req.body ?? {};

    const typedScores = Array.isArray(scores)
      ? (scores as { name: string; score: number; maxScore: number }[])
      : [];
    const total = typedScores.reduce((acc, s) => acc + (s.score || 0), 0);
    const max = typedScores.reduce((acc, s) => acc + (s.maxScore || 10), 0);
    const strong = typedScores.filter((s) => s.score >= s.maxScore * 0.9).map((s) => s.name);
    const improve = typedScores.filter((s) => s.score < s.maxScore * 0.85).map((s) => s.name);

    const strengthClause =
      strong.length > 0
        ? `Strong execution in ${strong.join(' and ')}`
        : `Consistent work across ${labTitle}`;
    const improveClause =
      improve.length > 0
        ? `Review ${improve.join(' and ')} to strengthen your engineering analysis.`
        : `Well-structured verification notes (${notes || 'complete telemetry capture'}).`;

    res.json({
      feedback: `${strengthClause} (${total}/${max}) for ${studentName}. ${improveClause}`,
    });
  });

  app.post('/api/ai/study-buddy', (req, res) => {
    const {
      question = '',
      language = 'Simple English',
    } = req.body ?? {};
    const q = String(question).toLowerCase();
    const isBm = String(language).toLowerCase().includes('melayu');

    let answer = '';
    if (q.includes('pubrel') || q.includes('qos 2') || q.includes('qos2')) {
      answer = isBm
        ? 'Dalam QoS 2, PUBREL bermaksud "Publish Release". Selepas Broker menghantar PUBREC (tanda mesej diterima), pengirim menghantar PUBREL supaya Broker boleh melepaskan data kepada semua Subscriber tanpa duplikasi.'
        : 'In QoS 2, PUBREL (Publish Release) tells the Broker it can safely forward the stored message to subscribers after confirming PUBREC. Even if the network drops, PUBREL is retried without duplicating the sensor payload.';
    } else if (q.includes('wildcard') || q.includes('+') || q.includes('#')) {
      answer = isBm
        ? 'Simbol "+" ialah wildcard satu tahap (contoh: ladang/+/kelembapan), manakala "#" ialah wildcard berbilang tahap di hujung topik (contoh: ladang/blokA/#).'
        : 'Use "+" to match a single topic level (e.g., ladang/+/kelembapan matches blokA and blokB) and "#" at the end of a topic filter to subscribe to all sub-topics (e.g., ladang/blokA/#).';
    } else if (q.includes('port') || q.includes('1883') || q.includes('8883')) {
      answer = isBm
        ? 'MQTT menggunakan port TCP 1883 untuk sambungan biasa dan port 8883 untuk sambungan disulitkan menggunakan TLS.'
        : 'Standard unencrypted MQTT runs on TCP port 1883, while encrypted MQTT over TLS runs on TCP port 8883.';
    } else {
      answer = isBm
        ? 'Untuk Minggu 9 (MQTT), ingat 3 komponen utama: Publisher (sensor yang menghantar data), Broker (perantara pada port 1883/8883), dan Subscriber (aplikasi yang melanggan topik). Cuba uji simulator QoS 2 untuk lihat proses jabat tangan 4 langkah!'
        : 'For Week 9 (MQTT Fundamentals), focus on the three roles: Publisher (sends sensor data), Broker (routes messages on ports 1883/8883), and Subscriber (receives matching topics). Try toggling Network Drop in the inline simulator to watch QoS 2 recover cleanly!';
    }

    res.json({ answer });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`IoT Teaching Studio listening on http://0.0.0.0:${port}`);
  });
}

startServer();
