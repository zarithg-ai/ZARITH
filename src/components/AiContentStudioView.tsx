import React, { useState } from 'react';
import { INITIAL_STUDIO_VERSIONS } from '../data/initialData';
import { BloomLevel, StudioBlock, StudioVersion } from '../types';

interface AiContentStudioViewProps {
  selectedTopic: string;
  onChangeTopic: (topic: string) => void;
  defaultTargetLevel: 'Bachelor' | 'Diploma';
  defaultMalaysianContext: boolean;
  onPublishPack: (topic: string) => void;
}

const TOPICS = [
  'Topic 3.3: MQTT Fundamentals',
  'Topic 3.4: CoAP & Lightweight REST',
  'Topic 4.1: LoRaWAN Architecture',
];

const BLOOM_OPTIONS: { level: BloomLevel; colorClass: string }[] = [
  { level: 'Understand', colorClass: 'border-bloom-understand/40 bg-bloom-understand/15 text-bloom-understand dark:text-sky-300' },
  { level: 'Apply', colorClass: 'border-bloom-apply/40 bg-bloom-apply/15 text-bloom-apply dark:text-teal-300' },
  { level: 'Analyse', colorClass: 'border-bloom-analyse/40 bg-bloom-analyse/15 text-bloom-analyse dark:text-purple-300' },
];

const INITIAL_CHECKLIST = [
  { id: 'c1', text: 'Verify default MQTT ports 1883/8883', checked: true },
  { id: 'c2', text: 'Verify QoS 0/1/2 delivery guarantees', checked: false },
  { id: 'c3', text: 'Verify wildcard + and # rules', checked: false },
];

export const AiContentStudioView: React.FC<AiContentStudioViewProps> = ({
  selectedTopic,
  onChangeTopic,
  defaultTargetLevel,
  defaultMalaysianContext,
  onPublishPack,
}) => {
  const [versions, setVersions] = useState<StudioVersion[]>(INITIAL_STUDIO_VERSIONS);
  const [activeVersionId, setActiveVersionId] = useState('v3');
  const [blocks, setBlocks] = useState<StudioBlock[]>(INITIAL_STUDIO_VERSIONS[0].blocks);
  const [activeBlooms, setActiveBlooms] = useState<BloomLevel[]>(['Understand', 'Apply', 'Analyse']);
  const [malaysianContext, setMalaysianContext] = useState(defaultMalaysianContext);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [currentStep, setCurrentStep] = useState<number>(4);
  const [toast, setToast] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string>('slide-1');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const toggleBloom = (level: BloomLevel) => {
    setActiveBlooms((prev) =>
      prev.includes(level) ? (prev.length > 1 ? prev.filter((b) => b !== level) : prev) : [...prev, level]
    );
  };

  const handleRefine = async (action: string) => {
    const targetBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];
    if (!targetBlock) return;
    setIsRefining(action);
    setErrorBanner(null);

    try {
      const response = await fetch('/api/ai/refine-block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic,
          blockTitle: targetBlock.title,
          currentHtml: targetBlock.html,
          action,
          targetLevel: defaultTargetLevel,
          malaysianContext,
          language: 'English with BM Glossary',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to refine content');
      }

      const updatedBlocks = blocks.map((b) =>
        b.id === targetBlock.id ? { ...b, html: data.refinedHtml || b.html } : b
      );
      setBlocks(updatedBlocks);

      const nextVerNum = versions.length + 1;
      const newVersion: StudioVersion = {
        id: `v${nextVerNum}`,
        version: `v${nextVerNum} Draft`,
        label: `${action} · Just now`,
        timestamp: 'Just now',
        blocks: updatedBlocks,
      };
      setVersions((prev) => [newVersion, ...prev]);
      setActiveVersionId(newVersion.id);
      showToast(data.summary || `Applied "${action}" to ${targetBlock.label}`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to reach AI Content Studio service.');
    } finally {
      setIsRefining(null);
    }
  };

  const handleGenerateTopicPack = async (newTopic: string) => {
    onChangeTopic(newTopic);
    setIsRefining('Generate');
    setErrorBanner(null);
    try {
      const response = await fetch('/api/ai/generate-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: newTopic,
          targetLevel: defaultTargetLevel,
          blooms: activeBlooms,
          clos: ['CLO2', 'CLO3'],
          language: 'English with BM Glossary',
          malaysianContext,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate topic pack');
      }
      if (Array.isArray(data.slides) && data.slides.length > 0) {
        const nextBlocks: StudioBlock[] = data.slides.map((s: any, idx: number) => ({
          id: `slide-${idx + 1}`,
          label: s.label || `SLIDE ${idx + 1}`,
          title: s.title || newTopic,
          bloom: (['Remember', 'Understand', 'Apply', 'Analyse', 'Evaluate', 'Create'].includes(s.bloom)
            ? s.bloom
            : 'Understand') as BloomLevel,
          html: s.html || '<p>Generated slide content.</p>',
        }));
        setBlocks(nextBlocks);
        setSelectedBlockId(nextBlocks[0].id);
        const nextVerNum = versions.length + 1;
        const newVer: StudioVersion = {
          id: `v${nextVerNum}`,
          version: `v${nextVerNum} Draft`,
          label: `Generated ${newTopic.split(':')[0]} · Just now`,
          timestamp: 'Just now',
          blocks: nextBlocks,
        };
        setVersions((prev) => [newVer, ...prev]);
        setActiveVersionId(newVer.id);
      }
      if (Array.isArray(data.checklist) && data.checklist.length > 0) {
        setChecklist(
          data.checklist.map((item: string, idx: number) => ({
            id: `gen-c-${idx}`,
            text: item,
            checked: false,
          }))
        );
      }
      showToast(`Generated aligned slides for ${newTopic}`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to generate pack for selected topic.');
    } finally {
      setIsRefining(null);
    }
  };

  const restoreVersion = (ver: StudioVersion) => {
    setActiveVersionId(ver.id);
    setBlocks(ver.blocks);
    showToast(`Restored ${ver.version}`);
  };

  const checkedCount = checklist.filter((c) => c.checked).length;

  const getBloomColor = (bloom: BloomLevel) => {
    switch (bloom) {
      case 'Understand':
        return 'text-bloom-understand dark:text-sky-300';
      case 'Analyse':
        return 'text-bloom-analyse dark:text-purple-300';
      case 'Apply':
        return 'text-bloom-apply dark:text-teal-300';
      case 'Evaluate':
        return 'text-bloom-evaluate dark:text-amber-300';
      case 'Create':
        return 'text-bloom-create dark:text-red-300';
      default:
        return 'text-bloom-remember dark:text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header & 5-Step Authoring Stepper */}
      <section className="glass-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant dark:text-slate-400">
              <span className="text-primary-container dark:text-inverse-primary uppercase tracking-wider">
                AI Content Studio
              </span>
              <span aria-hidden="true">·</span>
              <span>BET 30403 · Internet of Things</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-primary dark:text-white mt-1">
              {selectedTopic}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {toast && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>{toast}</span>
              </span>
            )}
          </div>
        </div>

        {errorBanner && (
          <div className="p-3 rounded-lg bg-error-container text-on-error-container text-sm flex items-center justify-between gap-3">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 5-Step Authoring Stepper */}
        <nav aria-label="Authoring Progress" className="w-full overflow-x-auto pb-1">
          <ol className="flex items-center justify-between min-w-[640px] gap-2">
            {[
              { step: 1, label: '1. Topic' },
              { step: 2, label: '2. Parameters' },
              { step: 3, label: '3. Generate' },
              { step: 4, label: '4. Review & Refine' },
              { step: 5, label: '5. Publish' },
            ].map((item, idx) => {
              const isCompleted = item.step < currentStep;
              const isCurrent = item.step === currentStep;
              return (
                <li
                  key={item.step}
                  className={`flex items-center gap-2.5 ${idx < 4 ? 'flex-1' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => setCurrentStep(item.step)}
                    className="flex items-center gap-2 shrink-0 text-left"
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-all ${
                        isCompleted
                          ? 'bg-secondary text-on-secondary'
                          : isCurrent
                          ? 'bg-primary-container text-on-primary ring-4 ring-primary-container/20'
                          : 'bg-surface-container-high dark:bg-slate-700 text-on-surface-variant dark:text-slate-300'
                      }`}
                    >
                      {isCompleted ? (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      ) : (
                        item.step
                      )}
                    </span>
                    <span
                      className={`text-sm whitespace-nowrap ${
                        isCurrent
                          ? 'font-bold text-primary-container dark:text-inverse-primary'
                          : isCompleted
                          ? 'font-medium text-on-surface dark:text-slate-100'
                          : 'text-on-surface-variant dark:text-slate-400'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                  {idx < 4 && (
                    <div
                      className={`h-0.5 flex-1 rounded-full ${
                        isCompleted
                          ? 'bg-secondary/40'
                          : isCurrent
                          ? 'bg-outline-variant/50 dark:bg-slate-700'
                          : 'bg-outline-variant/40 dark:bg-slate-700'
                      }`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </section>

      {/* 12-Column Authoring Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PARAMETERS PANEL (3 cols) */}
        <aside className="lg:col-span-3 glass-card rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant/30 dark:border-slate-700 pb-3">
            <h2 className="text-base font-semibold text-primary dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container dark:text-inverse-primary">
                tune
              </span>
              Parameters
            </h2>
            <span className="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400">
              ACTIVE
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="topic-select"
              className="text-xs font-medium text-on-surface-variant dark:text-slate-400"
            >
              Topic
            </label>
            <select
              id="topic-select"
              value={selectedTopic}
              onChange={(e) => handleGenerateTopicPack(e.target.value)}
              className="rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 px-3 py-2 focus:border-primary-container focus:ring-2 focus:ring-primary-container/20"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                Target Level
              </span>
              <div className="px-3 py-2 rounded-lg bg-surface-container-low dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700 text-sm font-medium text-on-surface dark:text-slate-100 flex items-center justify-between">
                <span>{defaultTargetLevel}</span>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-slate-400">
                  school
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                Duration
              </span>
              <div className="px-3 py-2 rounded-lg bg-surface-container-low dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700 text-sm font-medium text-on-surface dark:text-slate-100 flex items-center justify-between">
                <span>2-hr Lecture + 1-hr Lab</span>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-slate-400">
                  schedule
                </span>
              </div>
            </div>
          </div>

          {/* Bloom's Taxonomy Multi-Select */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
              Bloom&apos;s Taxonomy
            </span>
            <div className="flex flex-wrap gap-2">
              {BLOOM_OPTIONS.map((b) => {
                const selected = activeBlooms.includes(b.level);
                return (
                  <button
                    key={b.level}
                    type="button"
                    onClick={() => toggleBloom(b.level)}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all ${
                      selected
                        ? b.colorClass
                        : 'border-outline-variant/40 bg-surface-container-low/60 dark:bg-slate-800 text-on-surface-variant dark:text-slate-400'
                    }`}
                  >
                    {selected && <span className="material-symbols-outlined text-[14px]">check</span>}
                    {b.level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linked CLOs */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
              Linked CLOs
            </span>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-on-surface dark:text-slate-200">
              <span className="px-3 py-1 rounded-lg bg-surface-container-high dark:bg-slate-800 border border-outline-variant/50 dark:border-slate-700">
                CLO2
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-high dark:bg-slate-800 border border-outline-variant/50 dark:border-slate-700">
                CLO3
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
              Language
            </span>
            <div className="px-3 py-2 rounded-lg bg-surface-container-low dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700 text-sm text-on-surface dark:text-slate-100">
              English with BM Glossary
            </div>
          </div>

          {/* Malaysian IoT Context Toggle */}
          <div className="p-3.5 rounded-xl bg-secondary-container/30 dark:bg-teal-950/35 border border-secondary/30 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-on-secondary-container dark:text-teal-300">
                Malaysian IoT Context
              </p>
              <p className="text-xs text-on-surface-variant dark:text-slate-300 mt-0.5">
                Smart Agriculture / Palm-Oil Estate
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={malaysianContext}
              onClick={() => setMalaysianContext((v) => !v)}
              className={`relative inline-flex h-5 w-10 shrink-0 rounded-full transition-colors ${
                malaysianContext ? 'bg-secondary' : 'bg-outline-variant'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                  malaysianContext ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </aside>

        {/* CENTER MAIN WORKSPACE (6 cols) */}
        <section className="lg:col-span-6 flex flex-col gap-4">
          <div className="glass-elevated rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-tertiary-fixed-variant dark:text-amber-300">
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                AI-generated, please review
              </span>
              <button
                type="button"
                onClick={() => {
                  setCurrentStep(5);
                  onPublishPack(selectedTopic);
                  showToast('Approved & published to NetClass BMI');
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-unikl-royal text-sm font-semibold flex items-center gap-2 transition-all shadow-sm whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">publish</span>
                Approve &amp; Publish
              </button>
            </div>

            {/* Inline Refinement Toolbar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/30 dark:border-slate-700">
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400 mr-1">
                Refine active slide:
              </span>
              {[
                { action: 'Regenerate', icon: 'refresh' },
                { action: 'Make Simpler', icon: 'compress' },
                { action: 'Make Harder', icon: 'trending_up' },
                { action: 'Add Example', icon: 'add_circle' },
                { action: 'Shorten', icon: 'short_text' },
              ].map((btn) => (
                <button
                  key={btn.action}
                  type="button"
                  disabled={Boolean(isRefining)}
                  onClick={() => handleRefine(btn.action)}
                  className="px-2.5 py-1.5 rounded-lg bg-surface-container-low dark:bg-slate-800 hover:bg-surface-container dark:hover:bg-slate-700 text-primary dark:text-inverse-primary text-xs font-medium border border-outline-variant/50 dark:border-slate-700 flex items-center gap-1 transition-all disabled:opacity-50 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {isRefining === btn.action ? 'progress_activity' : btn.icon}
                  </span>
                  {btn.action}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Slide Outline & Lecture Notes Blocks */}
          <div className="flex flex-col gap-4">
            {blocks.map((block) => {
              const isSelected = selectedBlockId === block.id;
              return (
                <article
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`glass-card rounded-xl p-5 flex flex-col gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-primary-container/30 dark:ring-inverse-primary/30'
                      : 'hover:border-primary-container/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-primary-container text-on-primary text-[11px] font-semibold shrink-0">
                        {block.label}
                      </span>
                      <h3 className="text-base font-semibold text-primary dark:text-white truncate">
                        {block.title}
                      </h3>
                    </div>
                    <span className={`text-xs font-semibold shrink-0 ${getBloomColor(block.bloom)}`}>
                      {block.bloom}
                    </span>
                  </div>
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const updatedHtml = e.currentTarget.innerHTML;
                      setBlocks((prev) =>
                        prev.map((item) => (item.id === block.id ? { ...item, html: updatedHtml } : item))
                      );
                    }}
                    dangerouslySetInnerHTML={{ __html: block.html }}
                    className="p-3.5 rounded-lg bg-surface-container-lowest/80 dark:bg-slate-900/70 border border-outline-variant/40 dark:border-slate-700 focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15 text-sm text-on-surface dark:text-slate-200 leading-relaxed"
                  />
                </article>
              );
            })}
          </div>
        </section>

        {/* RIGHT SIDEBAR (3 cols) */}
        <aside className="lg:col-span-3 flex flex-col gap-6">
          {/* Technical Accuracy Checklist */}
          <div className="glass-card rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 dark:border-slate-700 pb-3">
              <h2 className="text-base font-semibold text-primary dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary dark:text-teal-300">
                  verified
                </span>
                Technical Accuracy
              </h2>
              <span className="text-xs font-semibold text-on-secondary-container dark:text-teal-300 tabular-nums">
                {checkedCount} / {checklist.length}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {checklist.map((item) => (
                <label key={item.id} className="flex items-start gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() =>
                      setChecklist((prev) =>
                        prev.map((c) => (c.id === item.id ? { ...c, checked: !c.checked } : c))
                      )
                    }
                    className="mt-0.5 rounded border-outline-variant text-primary-container focus:ring-primary-container"
                  />
                  <span className="text-sm text-on-surface dark:text-slate-200 group-hover:text-primary dark:group-hover:text-white transition-colors">
                    {item.text}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Version History */}
          <div className="glass-card rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 dark:border-slate-700 pb-3">
              <h2 className="text-base font-semibold text-primary dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container dark:text-inverse-primary">
                  history
                </span>
                Version History
              </h2>
            </div>
            <div className="flex flex-col gap-2.5">
              {versions.map((ver) => {
                const isActive = activeVersionId === ver.id;
                return (
                  <button
                    key={ver.id}
                    type="button"
                    onClick={() => restoreVersion(ver)}
                    className={`w-full text-left p-3 rounded-lg border flex items-center justify-between transition-all ${
                      isActive
                        ? 'bg-primary-fixed/50 dark:bg-slate-800 border-primary-container/30 dark:border-inverse-primary/30'
                        : 'bg-surface-container-low/70 dark:bg-slate-800/50 hover:bg-surface-container dark:hover:bg-slate-800 border-outline-variant/30 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          isActive
                            ? 'text-primary dark:text-inverse-primary'
                            : 'text-on-surface dark:text-slate-200'
                        }`}
                      >
                        {ver.version}
                      </p>
                      <p className="text-xs text-on-surface-variant dark:text-slate-400">
                        {ver.label}
                      </p>
                    </div>
                    {isActive ? (
                      <span className="text-[11px] font-bold text-primary-container dark:text-inverse-primary">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-slate-400">
                        restore
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
