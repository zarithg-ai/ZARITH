import React, { useState } from 'react';
import { UserRole } from '../types';

interface AnalyticsViewProps {
  role: UserRole;
}

const COURSE_ANALYTICS = {
  'ITT-302': {
    title: 'ITT-302: Connectivity & Networks for IoT',
    avgScore: '78.4%',
    simSessions: '2.6',
    cloTarget: '82%',
    atRisk: '5',
    modules: [
      { name: 'Module 1: Networking Protocols', pct: 84, color: 'bg-secondary', textColor: 'text-secondary dark:text-teal-300' },
      { name: 'Module 2: Data Link & VLSM Subnetting', pct: 69, color: 'bg-bloom-evaluate', textColor: 'text-bloom-evaluate dark:text-amber-300' },
      { name: 'Module 3: HTTP & MQTT', pct: 82, color: 'bg-primary-container dark:bg-sky-400', textColor: 'text-primary-container dark:text-sky-300' },
    ],
    clos: [
      { code: 'CLO1', bloom: 'Understand (C2)', pct: 86, bar: 'bg-secondary', attention: false },
      { code: 'CLO2', bloom: 'Apply (C3)', pct: 81, bar: 'bg-secondary', attention: false },
      { code: 'CLO3', bloom: 'Analyse (C4)', pct: 74, bar: 'bg-bloom-evaluate', attention: true },
      { code: 'CLO4', bloom: 'Evaluate (C5)', pct: 79, bar: 'bg-primary-container dark:bg-sky-400', attention: false },
      { code: 'CLO5', bloom: 'Create (C6)', pct: 84, bar: 'bg-secondary', attention: false },
    ],
  },
  'BITE 2043': {
    title: 'BITE 2043: Internet of Things Systems',
    avgScore: '81.2%',
    simSessions: '3.1',
    cloTarget: '85%',
    atRisk: '3',
    modules: [
      { name: 'Module 1: Sensor & Edge Nodes', pct: 89, color: 'bg-secondary', textColor: 'text-secondary dark:text-teal-300' },
      { name: 'Module 2: MQTT & Telemetry', pct: 79, color: 'bg-primary-container dark:bg-sky-400', textColor: 'text-primary-container dark:text-sky-300' },
      { name: 'Module 3: Cloud Alert Dashboards', pct: 74, color: 'bg-bloom-evaluate', textColor: 'text-bloom-evaluate dark:text-amber-300' },
    ],
    clos: [
      { code: 'CLO1', bloom: 'Understand (C2)', pct: 88, bar: 'bg-secondary', attention: false },
      { code: 'CLO2', bloom: 'Apply (C3)', pct: 84, bar: 'bg-secondary', attention: false },
      { code: 'CLO3', bloom: 'Analyse (C4)', pct: 77, bar: 'bg-primary-container dark:bg-sky-400', attention: false },
      { code: 'CLO4', bloom: 'Evaluate (C5)', pct: 82, bar: 'bg-secondary', attention: false },
      { code: 'CLO5', bloom: 'Create (C6)', pct: 86, bar: 'bg-secondary', attention: false },
    ],
  },
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ role }) => {
  const [courseKey, setCourseKey] = useState<'ITT-302' | 'BITE 2043'>('ITT-302');
  const [sentPacks, setSentPacks] = useState<Record<string, boolean>>({});

  const data = COURSE_ANALYTICS[courseKey];

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Course', data.title],
      ['Class Avg Quiz Score', data.avgScore],
      ['Simulator Sessions/Week', data.simSessions],
      ['CLO Attainment', data.cloTarget],
      ['Students At Risk', data.atRisk],
      ...data.clos.map((c) => [`${c.code} (${c.bloom})`, `${c.pct}%`]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${courseKey.toLowerCase().replace(/\s+/g, '-')}-clo-analytics.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary dark:text-white">
            Class Analytics &amp; CLO Attainment
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg glass-elevated text-on-surface dark:text-slate-100 text-sm font-medium">
              <span className="material-symbols-outlined text-[18px] text-secondary dark:text-teal-300">
                router
              </span>
              <select
                value={courseKey}
                onChange={(e) => setCourseKey(e.target.value as 'ITT-302' | 'BITE 2043')}
                className="bg-transparent border-none p-0 pr-6 text-sm font-semibold focus:ring-0 cursor-pointer"
              >
                <option value="ITT-302" className="dark:bg-slate-900">
                  ITT-302: Connectivity &amp; Networks for IoT
                </option>
                <option value="BITE 2043" className="dark:bg-slate-900">
                  BITE 2043: Internet of Things Systems
                </option>
              </select>
            </div>
            <span className="text-xs font-medium text-on-primary-fixed-variant dark:text-slate-300">
              Semester 2 · 2025/2026 {role === 'Coordinator' ? '· OBE Accreditation View' : ''}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl glass-card text-primary dark:text-inverse-primary text-sm font-semibold hover:bg-surface-container transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Printable PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold shadow-sm transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top KPI Row */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-on-surface-variant dark:text-slate-400">
              Class Avg Quiz Score
            </span>
            <div className="w-9 h-9 rounded-lg bg-primary-fixed/70 dark:bg-slate-800 text-primary dark:text-inverse-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">grading</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-3xl font-bold text-primary dark:text-white tabular-nums">
              {data.avgScore}
            </span>
            <span className="text-xs font-semibold text-secondary dark:text-teal-300">
              +3.2% vs last wk
            </span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-on-surface-variant dark:text-slate-400">
              Simulator Sessions/Week
            </span>
            <div className="w-9 h-9 rounded-lg bg-secondary-container/70 dark:bg-teal-950 text-secondary dark:text-teal-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">memory</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-primary dark:text-white tabular-nums">
              {data.simSessions}
            </span>
            <span className="text-xs text-on-surface-variant dark:text-slate-400">
              avg per student
            </span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-on-surface-variant dark:text-slate-400">
              CLO Attainment Target
            </span>
            <div className="w-9 h-9 rounded-lg bg-secondary-fixed/60 dark:bg-teal-950 text-on-secondary-fixed-variant dark:text-teal-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">track_changes</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-secondary dark:text-teal-300 tabular-nums">
              {data.cloTarget}
            </span>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
              / 80% target
            </span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-on-surface-variant dark:text-slate-400">
              Students At Risk
            </span>
            <div className="w-9 h-9 rounded-lg bg-tertiary-fixed/80 dark:bg-amber-950 text-bloom-evaluate dark:text-amber-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-3xl font-bold text-bloom-evaluate dark:text-amber-300 tabular-nums">
              {data.atRisk}
            </span>
            <span className="text-xs font-semibold text-bloom-evaluate dark:text-amber-300">
              Needs intervention
            </span>
          </div>
        </div>
      </section>

      {/* Middle Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topic-Level Performance */}
        <div className="lg:col-span-6 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
                  Topic-Level Performance
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-slate-400">
                  Average mastery across active {courseKey} modules
                </p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant dark:text-slate-400">
                bar_chart
              </span>
            </div>
            <div className="space-y-6">
              {data.modules.map((m) => (
                <div key={m.name}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-on-surface dark:text-slate-100">
                      {m.name}
                    </span>
                    <span className={`text-sm font-bold tabular-nums ${m.textColor}`}>
                      {m.pct}%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container-high dark:bg-slate-700 overflow-hidden">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-outline-variant/40 dark:border-slate-700 flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-400">
            <span>Benchmark threshold: 75%</span>
            <span className="text-bloom-evaluate dark:text-amber-300 font-semibold">
              1 module below benchmark
            </span>
          </div>
        </div>

        {/* CLO Attainment & Coverage */}
        <div className="lg:col-span-6 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
                  CLO Attainment &amp; Coverage
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-slate-400">
                  Mapped to Bloom&apos;s Taxonomy cognitive levels
                </p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant dark:text-slate-400">
                school
              </span>
            </div>
            <div className="space-y-3.5">
              {data.clos.map((clo) => (
                <div
                  key={clo.code}
                  className={`flex items-center justify-between gap-4 p-3 rounded-lg ${
                    clo.attention
                      ? 'bg-tertiary-fixed/30 dark:bg-amber-950/30 border border-bloom-evaluate/30'
                      : 'bg-surface-container-low/70 dark:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-bold text-primary dark:text-white">
                      {clo.code}
                    </span>
                    <span className="text-xs font-medium text-on-surface-variant dark:text-slate-300">
                      {clo.bloom}
                    </span>
                    {clo.attention && (
                      <span className="text-xs text-bloom-evaluate dark:text-amber-300 font-semibold">
                        · Needs attention
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 w-44 shrink-0">
                    <div className="flex-1 h-2.5 rounded-full bg-surface-container-high dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${clo.bar}`}
                        style={{ width: `${clo.pct}%` }}
                      />
                    </div>
                    <span
                      className={`text-sm font-bold w-10 text-right tabular-nums ${
                        clo.attention
                          ? 'text-bloom-evaluate dark:text-amber-300'
                          : 'text-on-surface dark:text-slate-100'
                      }`}
                    >
                      {clo.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Most-Missed Questions & At-Risk Students */}
      <section className="glass-card rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
              Most-Missed Questions &amp; At-Risk Students
            </h2>
            <p className="text-sm text-on-surface-variant dark:text-slate-400">
              Top struggled concepts and flagged students requiring targeted intervention
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="text-bloom-evaluate dark:text-amber-300">2 Struggled Concepts</span>
            <span className="text-outline-variant">·</span>
            <span className="text-error dark:text-red-300">{data.atRisk} Flagged Students</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/50 dark:border-slate-700 text-on-surface-variant dark:text-slate-400 text-xs font-semibold">
                <th className="py-3 px-4">Struggled Concept / Student</th>
                <th className="py-3 px-4">Module &amp; CLO</th>
                <th className="py-3 px-4">Avg Score / Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 dark:divide-slate-700 text-sm">
              {[
                {
                  id: 'vlsm',
                  concept: 'IPv4 VLSM Subnetting',
                  students: 'Flagged: Amirul Hakim, Nurul Izzah, +3 others',
                  module: 'Module 2 · CLO3',
                  avg: '41% avg',
                },
                {
                  id: 'pubrel',
                  concept: 'MQTT QoS 2 PUBREL',
                  students: 'Flagged: Daniel Tan, Siti Sarah, +1 other',
                  module: 'Module 3 · CLO3',
                  avg: '54% avg',
                },
              ].map((row) => {
                const sent = sentPacks[row.id];
                return (
                  <tr key={row.id} className="hover:bg-surface-container-low/60 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="py-4 px-4">
                      <p className="font-semibold text-on-surface dark:text-white">{row.concept}</p>
                      <p className="text-xs text-on-surface-variant dark:text-slate-400">{row.students}</p>
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-on-primary-fixed-variant dark:text-slate-300">
                      {row.module}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-bloom-evaluate dark:text-amber-300 tabular-nums">
                        {row.avg}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        disabled={sent}
                        onClick={() => setSentPacks((prev) => ({ ...prev, [row.id]: true }))}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                          sent
                            ? 'bg-secondary-container text-on-secondary-container dark:bg-teal-950 dark:text-teal-200'
                            : 'bg-primary-container hover:bg-unikl-royal text-on-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {sent ? 'check' : 'send'}
                        </span>
                        <span>{sent ? 'Remedial Pack Sent' : 'Send Remedial Pack'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
