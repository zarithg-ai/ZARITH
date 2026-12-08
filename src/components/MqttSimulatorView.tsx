import React, { useMemo, useState } from 'react';
import { MQTT_PRESETS } from '../data/initialData';
import { MqttScenarioPreset } from '../types';

interface HandshakeStep {
  num: number;
  name: string;
  direction: 'right' | 'left';
  routeLabel: string;
  barColor: string;
  textColor: string;
}

const QOS_STEPS: Record<0 | 1 | 2, HandshakeStep[]> = {
  0: [
    {
      num: 1,
      name: 'PUBLISH',
      direction: 'right',
      routeLabel: 'Sensor → Broker → Subscribers',
      barColor: 'bg-bloom-understand',
      textColor: 'text-bloom-understand dark:text-sky-300',
    },
  ],
  1: [
    {
      num: 1,
      name: 'PUBLISH',
      direction: 'right',
      routeLabel: 'Sensor → Broker',
      barColor: 'bg-bloom-understand',
      textColor: 'text-bloom-understand dark:text-sky-300',
    },
    {
      num: 2,
      name: 'PUBACK',
      direction: 'left',
      routeLabel: 'Broker → Sensor',
      barColor: 'bg-bloom-apply',
      textColor: 'text-bloom-apply dark:text-teal-300',
    },
  ],
  2: [
    {
      num: 1,
      name: 'PUBLISH',
      direction: 'right',
      routeLabel: 'Sensor → Broker',
      barColor: 'bg-bloom-understand',
      textColor: 'text-bloom-understand dark:text-sky-300',
    },
    {
      num: 2,
      name: 'PUBREC',
      direction: 'left',
      routeLabel: 'Broker → Sensor',
      barColor: 'bg-bloom-apply',
      textColor: 'text-bloom-apply dark:text-teal-300',
    },
    {
      num: 3,
      name: 'PUBREL',
      direction: 'right',
      routeLabel: 'Sensor → Broker',
      barColor: 'bg-bloom-evaluate',
      textColor: 'text-bloom-evaluate dark:text-amber-300',
    },
    {
      num: 4,
      name: 'PUBCOMP',
      direction: 'left',
      routeLabel: 'Broker → Subscribers',
      barColor: 'bg-bloom-analyse',
      textColor: 'text-bloom-analyse dark:text-purple-300',
    },
  ],
};

export const MqttSimulatorView: React.FC = () => {
  const [presets, setPresets] = useState<MqttScenarioPreset[]>(MQTT_PRESETS);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(MQTT_PRESETS[0].id);
  const [qos, setQos] = useState<0 | 1 | 2>(2);
  const [retained, setRetained] = useState(true);
  const [lwt, setLwt] = useState(true);
  const [networkDrop, setNetworkDrop] = useState(false);
  const [publisherName, setPublisherName] = useState(MQTT_PRESETS[0].publisherName);
  const [topic, setTopic] = useState(MQTT_PRESETS[0].topic);
  const [payload, setPayload] = useState(MQTT_PRESETS[0].payload);

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStepIndex, setActiveStepIndex] = useState(2); // 0-indexed, Step 3 PUBREL
  const [toast, setToast] = useState<string | null>(null);
  const [embedModalOpen, setEmbedModalOpen] = useState(false);

  const [explanation, setExplanation] = useState({
    stepLabel: 'STEP 3: PUBREL',
    bloom: 'Bloom: Understand',
    title: 'Why does the sensor send PUBREL?',
    body: 'Think of PUBREL (Publish Release) as saying: "Okay Broker, I know you safely received my soil moisture reading (via PUBREC). You can now release it to the Dashboard and Logger!"',
    takeaway:
      'If the network drops before PUBREL arrives, the sensor will resend PUBREL—never the original data—preventing duplicate readings.',
  });
  const [isExplaining, setIsExplaining] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const steps = useMemo(() => QOS_STEPS[qos], [qos]);
  const clampedStepIdx = Math.min(activeStepIndex, steps.length - 1);
  const currentStep = steps[clampedStepIdx] ?? steps[0];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const applyPreset = (id: string) => {
    setSelectedPresetId(id);
    const p = presets.find((item) => item.id === id);
    if (!p) return;
    setQos(p.qos);
    setRetained(p.retained);
    setLwt(p.lwt);
    setNetworkDrop(p.networkDrop);
    setPublisherName(p.publisherName);
    setTopic(p.topic);
    setPayload(p.payload);
    setActiveStepIndex(p.qos === 2 ? 2 : 0);
  };

  const handleSavePreset = () => {
    const newPreset: MqttScenarioPreset = {
      id: `custom-${Date.now()}`,
      name: `Custom QoS ${qos} (${topic.split('/')[0]})`,
      qos,
      retained,
      lwt,
      networkDrop,
      publisherName,
      topic,
      payload,
    };
    setPresets((prev) => [...prev, newPreset]);
    setSelectedPresetId(newPreset.id);
    showToast(`Saved preset "${newPreset.name}"`);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setActiveStepIndex((prev) => (prev + 1) % steps.length);
  };

  const handleExplainStep = async () => {
    setIsExplaining(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/explain-mqtt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qos,
          stepName: currentStep.name,
          networkDrop,
          topic,
          payload,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to explain MQTT step');
      }
      setExplanation({
        stepLabel: `STEP ${currentStep.num}: ${currentStep.name}`,
        bloom: `Bloom: ${data.bloom || 'Understand'}`,
        title: data.title || `How ${currentStep.name} works in QoS ${qos}`,
        body: data.explanation || '',
        takeaway: data.takeaway || '',
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setIsExplaining(false);
    }
  };

  const qosLabel =
    qos === 0 ? 'At Most Once' : qos === 1 ? 'At Least Once' : 'Exactly Once';

  return (
    <div className="space-y-6">
      {/* Simulator Header Bar */}
      <section className="glass-elevated rounded-xl p-4 md:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm shrink-0">
            <span className="material-symbols-outlined text-[22px]">lan</span>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-2xl font-bold text-primary dark:text-white">
                MQTT Broker Simulator
              </h1>
              <span className="text-xs font-semibold text-on-secondary-container dark:text-teal-300">
                · LIVE SANDBOX
              </span>
            </div>
            <p className="text-xs text-on-surface-variant dark:text-slate-300">
              Interactive Protocol &amp; QoS Handshake Visualizer · CLO2: Analyse IoT Transport Protocols
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {toast && (
            <span className="text-xs font-semibold text-on-secondary-container dark:text-teal-300">
              {toast}
            </span>
          )}
          <div className="flex items-center gap-2 bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 rounded-lg px-3 py-2">
            <span className="material-symbols-outlined text-[18px] text-primary dark:text-inverse-primary">
              tune
            </span>
            <label htmlFor="scenario-preset" className="sr-only">
              Scenario Preset
            </label>
            <select
              id="scenario-preset"
              value={selectedPresetId}
              onChange={(e) => applyPreset(e.target.value)}
              className="bg-transparent border-none p-0 pr-6 text-sm font-medium text-primary dark:text-slate-100 focus:ring-0 cursor-pointer"
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id} className="dark:bg-slate-900">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSavePreset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg glass-surface border border-primary-container/40 dark:border-slate-600 text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-surface-container dark:hover:bg-slate-800 transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">bookmark_add</span>
            <span>Save Scenario Preset</span>
          </button>

          <button
            type="button"
            onClick={() => setEmbedModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal shadow-sm transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">integration_instructions</span>
            <span>Embed in Lesson</span>
          </button>
        </div>
      </section>

      {/* Main 3-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Virtual Clients (3 cols) */}
        <section className="lg:col-span-3 glass-surface rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary dark:text-inverse-primary text-[20px]">
                devices
              </span>
              <h2 className="text-base font-semibold text-primary dark:text-white">
                Virtual Clients
              </h2>
            </div>
            <span className="text-xs font-semibold text-primary dark:text-inverse-primary tabular-nums">
              3 Active
            </span>
          </div>

          {/* Publisher Card */}
          <div className="bg-surface-container-lowest/80 dark:bg-slate-800/80 rounded-xl p-3.5 border border-outline-variant/50 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-bloom-apply dark:text-teal-300">PUBLISHER</span>
              <span className="flex items-center gap-1.5 text-secondary dark:text-teal-300">
                <span
                  className={`w-2 h-2 rounded-full ${
                    networkDrop ? 'bg-error' : 'bg-secondary animate-pulse'
                  }`}
                />
                {networkDrop ? 'Link Unstable' : 'Online'}
              </span>
            </div>
            <p className="text-base font-semibold text-on-surface dark:text-white truncate">
              {publisherName}
            </p>
            <div className="bg-surface-container-low dark:bg-slate-900 rounded-lg px-2.5 py-1.5 border border-outline-variant/30 dark:border-slate-700">
              <p className="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400">
                TOPIC
              </p>
              <code className="text-xs font-mono text-primary dark:text-inverse-primary break-all">
                {topic}
              </code>
            </div>
          </div>

          {/* Subscribers List */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400 tracking-wider">
              SUBSCRIBERS
            </p>
            <div className="bg-surface-container-lowest/80 dark:bg-slate-800/80 rounded-xl p-3 border border-outline-variant/50 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  Dashboard_Client
                </p>
                <span className="text-[11px] font-semibold text-bloom-understand dark:text-sky-300">
                  Connected
                </span>
              </div>
              <code className="block text-xs font-mono text-bloom-understand dark:text-sky-300 bg-bloom-understand/10 px-2 py-1 rounded">
                ladang/+/kelembapan
              </code>
            </div>
            <div className="bg-surface-container-lowest/80 dark:bg-slate-800/80 rounded-xl p-3 border border-outline-variant/50 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  Logger_Client
                </p>
                <span className="text-[11px] font-semibold text-bloom-analyse dark:text-purple-300">
                  Connected
                </span>
              </div>
              <code className="block text-xs font-mono text-bloom-analyse dark:text-purple-300 bg-bloom-analyse/10 px-2 py-1 rounded">
                ladang/#
              </code>
            </div>
          </div>

          {/* QoS Selector */}
          <div className="space-y-2 pt-2 border-t border-outline-variant/40 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-primary dark:text-white">
                Quality of Service
              </span>
              <span className="text-xs font-semibold text-bloom-analyse dark:text-purple-300">
                {qosLabel}
              </span>
            </div>
            <div aria-label="QoS Level Selector" className="grid grid-cols-3 gap-2" role="group">
              {([0, 1, 2] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setQos(level);
                    setActiveStepIndex(level === 2 ? 2 : 0);
                  }}
                  className={`py-2 rounded-lg border text-sm font-semibold transition-all ${
                    qos === level
                      ? 'border-primary-container bg-primary-container text-on-primary shadow-sm'
                      : 'border-outline-variant dark:border-slate-700 bg-surface-container-lowest/70 dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-700'
                  }`}
                >
                  QoS {level}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles: Retained, LWT, Network Drop */}
          <div className="space-y-3 pt-2 border-t border-outline-variant/40 dark:border-slate-700">
            <label className="flex items-center justify-between cursor-pointer text-sm text-on-surface dark:text-slate-200">
              <span>Retained Message</span>
              <input
                type="checkbox"
                checked={retained}
                onChange={() => setRetained((v) => !v)}
                className="rounded border-outline-variant text-primary-container focus:ring-primary-container h-4 w-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer text-sm text-on-surface dark:text-slate-200">
              <span>Last Will &amp; Testament (LWT)</span>
              <input
                type="checkbox"
                checked={lwt}
                onChange={() => setLwt((v) => !v)}
                className="rounded border-outline-variant text-primary-container focus:ring-primary-container h-4 w-4"
              />
            </label>

            {/* Simulate Network Drop Toggle */}
            <div className="p-3 rounded-xl bg-error-container/50 dark:bg-red-950/40 border border-error/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-error dark:text-red-300 text-[20px] shrink-0">
                  wifi_off
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-error-container dark:text-red-200 truncate">
                    Simulate Network Drop
                  </p>
                  <p className="text-[11px] text-on-error-container/80 dark:text-red-300/80">
                    Test QoS {qos} recovery
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={networkDrop}
                onClick={() => setNetworkDrop((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  networkDrop ? 'bg-error' : 'bg-outline/40'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    networkDrop ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* CENTER CANVAS: Animated Packet-Flow Diagram (6 cols) */}
        <section className="lg:col-span-6 glass-elevated rounded-xl p-5 flex flex-col justify-between space-y-5">
          {/* Simulator Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/40 dark:border-slate-700 pb-4">
            <div>
              <h2 className="text-base font-semibold text-primary dark:text-white">
                QoS {qos} Handshake Sequence
              </h2>
              <p className="text-xs text-on-surface-variant dark:text-slate-400">
                {qos === 0
                  ? '1-Way Fire-and-Forget: PUBLISH'
                  : qos === 1
                  ? '2-Way Handshake: PUBLISH → PUBACK'
                  : '4-Way Handshake: PUBLISH → PUBREC → PUBREL → PUBCOMP'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isPlaying
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'glass-surface border border-outline-variant dark:border-slate-600 text-on-surface dark:text-slate-200 hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                <span>Play</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  !isPlaying
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'glass-surface border border-outline-variant dark:border-slate-600 text-on-surface dark:text-slate-200 hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">pause</span>
                <span>Pause</span>
              </button>
              <button
                type="button"
                onClick={handleStep}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-surface border border-outline-variant dark:border-slate-600 text-on-surface dark:text-slate-200 text-xs font-semibold hover:bg-surface-container dark:hover:bg-slate-800 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">skip_next</span>
                <span>Step</span>
              </button>
            </div>
          </div>

          {/* Network Nodes & Sequence Diagram */}
          <div className="relative bg-surface-container-low/60 dark:bg-slate-900/60 rounded-xl p-4 md:p-6 border border-outline-variant/40 dark:border-slate-700 space-y-6">
            {/* 3 Nodes Header */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="glass-surface rounded-xl p-3 border-t-4 border-t-bloom-apply">
                <span className="material-symbols-outlined text-bloom-apply dark:text-teal-300 text-[24px]">
                  sensors
                </span>
                <p className="text-sm font-semibold text-primary dark:text-white mt-1 truncate">
                  {publisherName}
                </p>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400">Publisher</p>
              </div>
              <div className="glass-elevated rounded-xl p-3 border-t-4 border-t-primary-container">
                <span className="material-symbols-outlined text-primary-container dark:text-inverse-primary text-[24px]">
                  dns
                </span>
                <p className="text-sm font-semibold text-primary dark:text-white mt-1">
                  Virtual MQTT Broker
                </p>
                <p className="text-[11px] font-semibold text-secondary dark:text-teal-300">
                  Port 1883 · Active
                </p>
              </div>
              <div className="glass-surface rounded-xl p-3 border-t-4 border-t-bloom-understand">
                <span className="material-symbols-outlined text-bloom-understand dark:text-sky-300 text-[24px]">
                  monitoring
                </span>
                <p className="text-sm font-semibold text-primary dark:text-white mt-1">
                  Subscribers (2)
                </p>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                  Dashboard &amp; Logger
                </p>
              </div>
            </div>

            {/* Handshake Steps */}
            <div className="space-y-3 py-2">
              {steps.map((step, idx) => {
                const isActive = idx === clampedStepIdx;
                return (
                  <button
                    key={step.name}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left ${
                      isActive
                        ? 'bg-bloom-evaluate/10 dark:bg-amber-950/30 border border-bloom-evaluate/40'
                        : 'hover:bg-surface-container/50 dark:hover:bg-slate-800/50 border border-transparent'
                    }`}
                  >
                    <span className={`w-28 shrink-0 text-xs font-bold ${step.textColor}`}>
                      {step.num}. {step.name}
                    </span>
                    <div className="flex-1 relative h-2.5 bg-surface-container-highest dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`${
                          step.direction === 'right' ? 'animate-packet-right' : 'animate-packet-left'
                        } absolute top-0 left-0 w-1/3 h-full ${step.barColor} rounded-full`}
                        style={{
                          animationPlayState: isPlaying ? 'running' : 'paused',
                          animationDelay: `${idx * 0.55}s`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-on-surface-variant dark:text-slate-300 w-36 text-right shrink-0">
                      {step.routeLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Network Drop Alert Banner */}
            {networkDrop && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-error-container text-on-error-container border border-error/30">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="material-symbols-outlined text-[20px]">warning</span>
                  <span>
                    {qos === 2
                      ? 'Network Drop Simulated! Broker holding state until PUBREL retry succeeds.'
                      : qos === 1
                      ? 'Network Drop Simulated! Sender resending PUBLISH (DUP=1) until PUBACK arrives.'
                      : 'Network Drop Simulated! QoS 0 frame dropped without retry (fire-and-forget).'}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-error text-on-error text-[11px] font-bold shrink-0">
                  PACKET LOSS
                </span>
              </div>
            )}
          </div>

          {/* Live Telemetry Payload Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant dark:text-slate-300 bg-surface-container-lowest/75 dark:bg-slate-800/75 px-4 py-2.5 rounded-xl border border-outline-variant/40 dark:border-slate-700">
            <span>
              Payload: <code className="text-primary dark:text-inverse-primary font-mono font-semibold">{payload}</code>
            </span>
            <span className="flex items-center gap-1.5 text-secondary dark:text-teal-300 font-semibold">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              {qos === 2
                ? 'Zero Duplicate Delivery Guaranteed'
                : qos === 1
                ? 'At-Least-Once Delivery (DUP=1 on retry)'
                : 'Best-Effort Delivery (No ACK)'}
            </span>
          </div>
        </section>

        {/* RIGHT PANEL: Explain this step AI Assistant (3 cols) */}
        <section className="lg:col-span-3 glass-surface rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-bloom-analyse dark:text-purple-300 text-[20px]">
                auto_awesome
              </span>
              <h2 className="text-base font-semibold text-primary dark:text-white">
                Explain this step
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-bloom-understand dark:text-sky-300">
              AI Assistant
            </span>
          </div>

          <button
            type="button"
            disabled={isExplaining}
            onClick={handleExplainStep}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal shadow-sm transition-all disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isExplaining ? 'progress_activity' : 'psychology'}
            </span>
            <span>{isExplaining ? 'Generating...' : `Explain ${currentStep.name}`}</span>
          </button>

          {aiError && (
            <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-xs">
              {aiError}
            </div>
          )}

          {/* Student-Friendly Explanation Card */}
          <div className="bg-surface-container-lowest/90 dark:bg-slate-800/90 rounded-xl p-4 border border-outline-variant/50 dark:border-slate-700 space-y-3 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-bloom-evaluate dark:text-amber-300">
                {explanation.stepLabel}
              </span>
              <span className="text-on-surface-variant dark:text-slate-400">
                {explanation.bloom}
              </span>
            </div>
            <h3 className="text-base font-semibold text-primary dark:text-white">
              {explanation.title}
            </h3>
            <p className="text-sm text-on-surface-variant dark:text-slate-300 leading-relaxed">
              {explanation.body}
            </p>
            <div className="bg-surface-container-low dark:bg-slate-900 rounded-lg p-3 border border-outline-variant/30 dark:border-slate-700 space-y-1">
              <p className="text-xs font-semibold text-primary dark:text-inverse-primary">
                Key Takeaway for Students:
              </p>
              <p className="text-xs text-on-surface-variant dark:text-slate-300">
                {explanation.takeaway}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Embed in Lesson Modal */}
      {embedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                Embed Simulator in NetClass Lesson
              </h3>
              <button
                type="button"
                onClick={() => setEmbedModalOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-sm text-on-surface-variant dark:text-slate-300">
              Copy this NetClass embed snippet to place the pre-configured{' '}
              <strong>QoS {qos}</strong> scenario directly inside Week 9: MQTT Fundamentals.
            </p>
            <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
              {`<netclass-mqtt-sim preset="${selectedPresetId}" qos="${qos}" drop="${networkDrop}" topic="${topic}" />`}
            </pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `<netclass-mqtt-sim preset="${selectedPresetId}" qos="${qos}" drop="${networkDrop}" topic="${topic}" />`
                  );
                  setEmbedModalOpen(false);
                  showToast('Embed snippet copied & linked to Week 9');
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal"
              >
                Copy &amp; Embed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
