import React, { useState } from 'react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onExportAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onExportAllData,
}) => {
  const [draftSettings, setDraftSettings] = useState<AppSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const next = { ...draftSettings, [key]: value };
    setDraftSettings(next);
    // Apply visual theme/accessibility fields immediately for live preview
    if (key === 'themeMode' || key === 'glassIntensity' || key === 'highContrast') {
      onUpdateSettings(next);
    }
  };

  const handleSave = () => {
    onUpdateSettings(draftSettings);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  const glassLabel =
    draftSettings.glassIntensity === 1
      ? 'Subtle (8px blur)'
      : draftSettings.glassIntensity === 2
      ? 'Balanced (16px blur)'
      : 'Frosted (24px blur)';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary dark:text-white">
            Workspace &amp; AI Settings
          </h1>
          <p className="text-sm text-on-surface-variant dark:text-slate-400 mt-1">
            Manage your UniKL BMI lecturer profile, AI Content Studio defaults, accessibility, and PDPA compliance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              Settings saved
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold shadow-sm transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            Save Changes
          </button>
        </div>
      </div>

      {/* 2-Column Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Profile & Institution */}
        <section className="glass-card rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-fixed dark:bg-slate-800 flex items-center justify-center text-primary dark:text-inverse-primary">
                <span className="material-symbols-outlined text-[22px]">badge</span>
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-primary dark:text-white">
                  Profile &amp; Institution
                </h2>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Academic identity &amp; regional preferences
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-primary dark:text-inverse-primary">
              Verified Staff
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={draftSettings.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Staff ID
              </label>
              <input
                type="text"
                readOnly
                value={draftSettings.staffId}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low/80 dark:bg-slate-800/50 border border-outline-variant/60 dark:border-slate-700 text-sm text-on-surface-variant dark:text-slate-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Timezone
              </label>
              <select
                value={draftSettings.timezone}
                onChange={(e) => updateField('timezone', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100"
              >
                <option>MYT UTC+8 (Kuala Lumpur)</option>
                <option>UTC+0 (GMT)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Institution
              </label>
              <input
                type="text"
                value={draftSettings.institution}
                onChange={(e) => updateField('institution', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Programme
              </label>
              <input
                type="text"
                value={draftSettings.programme}
                onChange={(e) => updateField('programme', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Language Preference
              </label>
              <select
                value={draftSettings.languagePreference}
                onChange={(e) => updateField('languagePreference', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100"
              >
                <option>English with Bahasa Malaysia Glossary</option>
                <option>English (Technical Standard)</option>
                <option>Bahasa Malaysia</option>
              </select>
            </div>
          </div>
        </section>

        {/* Card 2: AI Content Studio Preferences */}
        <section className="glass-card rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-container dark:bg-teal-950 flex items-center justify-center text-secondary dark:text-teal-300">
                <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-primary dark:text-white">
                  AI Content Studio Preferences
                </h2>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Pedagogical defaults &amp; Malaysian IoT context
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-bloom-apply dark:text-teal-300">
              NetClass AI
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4 py-2">
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  Default Target Level
                </p>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Sets Bloom&apos;s Taxonomy depth for generated labs
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-surface-container dark:bg-slate-800 p-1 border border-outline-variant/50 dark:border-slate-700 shrink-0">
                {(['Bachelor', 'Diploma'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateField('defaultTargetLevel', lvl)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      draftSettings.defaultTargetLevel === lvl
                        ? 'bg-primary-container text-on-primary'
                        : 'text-on-surface-variant dark:text-slate-300 hover:text-primary'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-outline-variant/30 dark:border-slate-700" />

            {[
              {
                key: 'malaysianContextDefault' as const,
                title: 'Malaysian IoT Context Default',
                desc: 'Prioritise smart agriculture, palm-oil estates & flood monitoring',
              },
              {
                key: 'mandatoryAccuracyChecklist' as const,
                title: 'Mandatory Technical Accuracy Checklist',
                desc: 'Require protocol & pinout verification before publishing',
              },
              {
                key: 'autoSaveDrafts' as const,
                title: 'Auto-save drafts every 5s',
                desc: 'Syncs lecture notes & sequence diagrams automatically',
              },
            ].map((item) => {
              const checked = draftSettings[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-1">
                  <div>
                    <p className="text-sm font-semibold text-on-surface dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-on-surface-variant dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => updateField(item.key, !checked)}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                      checked ? 'bg-secondary' : 'bg-outline-variant/60'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                        checked ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Card 3: Appearance & Accessibility */}
        <section className="glass-card rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center gap-3 border-b border-outline-variant/40 dark:border-slate-700 pb-4">
            <div className="w-10 h-10 rounded-lg bg-tertiary-fixed dark:bg-amber-950 flex items-center justify-center text-on-tertiary-fixed-variant dark:text-amber-300">
              <span className="material-symbols-outlined text-[22px]">palette</span>
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-primary dark:text-white">
                Appearance &amp; Accessibility
              </h2>
              <p className="text-xs text-on-surface-variant dark:text-slate-400">
                Visual comfort &amp; WCAG 2.1 AA compliance
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {/* Theme Selector */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  Theme Mode
                </p>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Cool-slate glassmorphism surface
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-surface-container dark:bg-slate-800 p-1 border border-outline-variant/50 dark:border-slate-700 shrink-0">
                <button
                  type="button"
                  onClick={() => updateField('themeMode', 'light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    draftSettings.themeMode === 'light'
                      ? 'bg-primary-container text-on-primary'
                      : 'text-on-surface-variant dark:text-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">light_mode</span>
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => updateField('themeMode', 'dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    draftSettings.themeMode === 'dark'
                      ? 'bg-primary-container text-on-primary'
                      : 'text-on-surface-variant dark:text-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">dark_mode</span>
                  Dark
                </button>
              </div>
            </div>

            {/* Glassmorphism Intensity */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  Glassmorphism Intensity
                </p>
                <span className="text-xs text-primary dark:text-inverse-primary font-semibold">
                  {glassLabel}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                value={draftSettings.glassIntensity}
                onChange={(e) =>
                  updateField('glassIntensity', Number(e.target.value) as 1 | 2 | 3)
                }
                className="w-full accent-primary-container cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-semibold text-on-surface-variant dark:text-slate-400 mt-1">
                <span>Subtle</span>
                <span>Balanced</span>
                <span>Frosted</span>
              </div>
            </div>

            {/* High Contrast WCAG 2.1 AA */}
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline-variant/30 dark:border-slate-700">
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-white">
                  High Contrast (WCAG 2.1 AA)
                </p>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Increases border &amp; text contrast for projector rooms
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftSettings.highContrast}
                onClick={() => updateField('highContrast', !draftSettings.highContrast)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  draftSettings.highContrast ? 'bg-primary-container' : 'bg-outline-variant/60'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                    draftSettings.highContrast ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Card 4: Data & PDPA Compliance */}
        <section className="glass-card rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary-container/70 dark:bg-teal-950 flex items-center justify-center text-secondary dark:text-teal-300">
                  <span className="material-symbols-outlined text-[22px]">shield_lock</span>
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-primary dark:text-white">
                    Data &amp; PDPA Compliance
                  </h2>
                  <p className="text-xs text-on-surface-variant dark:text-slate-400">
                    Malaysia Personal Data Protection Act 2010
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-on-secondary-container dark:text-teal-300">
                PDPA Compliant
              </span>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low/90 dark:bg-slate-800/80 border border-outline-variant/50 dark:border-slate-700 flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-secondary dark:text-teal-300 shrink-0 mt-0.5">
                privacy_tip
              </span>
              <div className="text-sm text-on-surface-variant dark:text-slate-300">
                <p className="text-on-surface dark:text-white font-semibold mb-1">
                  Zero Student PII Sent to AI
                </p>
                <p>
                  All curriculum authoring, quiz generation, and protocol simulations strictly adhere to the{' '}
                  <strong className="text-on-surface dark:text-white">
                    Malaysia Personal Data Protection Act 2010 (PDPA)
                  </strong>
                  . Student names, matric numbers, and assessment grades remain isolated within UniKL BMI&apos;s local institutional tenant.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-outline-variant/30 dark:border-slate-700">
            <span className="text-xs text-on-surface-variant dark:text-slate-400">
              Last backup: Today, 09:42 AM MYT
            </span>
            <button
              type="button"
              onClick={onExportAllData}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 hover:bg-surface-container dark:hover:bg-slate-700 border border-primary-container/40 dark:border-slate-600 text-primary-container dark:text-inverse-primary text-sm font-semibold transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export All Course Data (JSON)
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
