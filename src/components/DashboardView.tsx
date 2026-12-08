import React, { useState } from 'react';
import { DraftItem, NavTab, UserRole } from '../types';

interface DashboardViewProps {
  role: UserRole;
  lecturerName: string;
  drafts: DraftItem[];
  onApproveDraft: (id: string) => void;
  onNavigate: (tab: NavTab) => void;
  onQuickGenerateWeek9: () => void;
  isGeneratingPack: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  role,
  lecturerName,
  drafts,
  onApproveDraft,
  onNavigate,
  onQuickGenerateWeek9,
  isGeneratingPack,
}) => {
  const [remedialSent, setRemedialSent] = useState(false);
  const [showTimetable, setShowTimetable] = useState(false);

  const pendingCount = drafts.filter((d) => d.status === 'pending').length;
  const firstName = lecturerName.split(' ').slice(0, 2).join(' ');

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Section: Welcome Header + Quick-Generate Lesson Pack CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Welcome Header */}
        <div className="lg:col-span-7 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3 text-xs font-semibold text-on-surface-variant dark:text-slate-400">
              <span className="text-on-primary-fixed dark:text-inverse-primary">
                Semester 2 · 2025/2026
              </span>
              <span aria-hidden="true">/</span>
              <span className="text-on-secondary-container dark:text-teal-300">
                UniKL BMI · NetClass
              </span>
              {role === 'Coordinator' && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="text-bloom-analyse dark:text-purple-300">OBE Audit Active</span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-[36px] sm:leading-[44px] font-bold text-primary dark:text-white tracking-tight text-balance">
              Welcome back, {firstName}
            </h1>
            <p className="text-base text-on-surface-variant dark:text-slate-300 mt-2">
              Your ITT-302 Connectivity &amp; Networks for IoT cohort has{' '}
              <span className="font-semibold text-on-surface dark:text-white">
                {pendingCount} AI-generated {pendingCount === 1 ? 'draft' : 'drafts'}
              </span>{' '}
              ready for review and{' '}
              <span className="font-semibold text-bloom-create dark:text-red-400">
                2 topic alerts
              </span>{' '}
              requiring attention.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-outline-variant/30 dark:border-slate-700/70">
            <div>
              <p className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                Active Students
              </p>
              <p className="text-2xl font-display font-bold text-primary dark:text-white mt-0.5 tabular-nums">
                84
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                Avg. Quiz Score
              </p>
              <p className="text-2xl font-display font-bold text-secondary dark:text-teal-300 mt-0.5 tabular-nums">
                78.4%
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                CLO Attainment
              </p>
              <p className="text-2xl font-display font-bold text-unikl-royal dark:text-inverse-primary mt-0.5 tabular-nums">
                82%
              </p>
            </div>
          </div>
        </div>

        {/* Quick-Generate Lesson Pack CTA Card */}
        <div className="lg:col-span-5 glass-elevated glass-card-hover rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary-fixed/50 dark:bg-blue-900/30 blur-2xl pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-apply dark:text-teal-300">
                <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                AI Studio Ready
              </span>
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                Week 9 · Topic 3.3
              </span>
            </div>
            <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
              Quick-Generate Lesson Pack
            </h2>
            <p className="text-sm text-on-surface-variant dark:text-slate-300 mt-1.5">
              Generate aligned slides, MQTT broker lab sheet, and Bloom-tagged quiz for{' '}
              <span className="font-semibold text-on-surface dark:text-white">
                Week 9: MQTT Fundamentals (Topic 3.3)
              </span>
              .
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isGeneratingPack}
              onClick={onQuickGenerateWeek9}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold shadow-sm transition-all duration-150 disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isGeneratingPack ? 'progress_activity' : 'bolt'}
              </span>
              <span>{isGeneratingPack ? 'Generating Pack...' : 'Generate Week 9 Pack'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest/85 dark:bg-slate-800 border border-primary-container/30 dark:border-slate-700 text-primary-container dark:text-inverse-primary hover:bg-surface-container dark:hover:bg-slate-700 text-sm font-medium transition-all duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>Configure</span>
            </button>
          </div>
        </div>
      </section>

      {/* Middle Grid: Drafts Awaiting Review | Upcoming Sessions | Class Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* (1) Drafts Awaiting Review */}
        <div className="lg:col-span-5 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary dark:text-inverse-primary">
                  rate_review
                </span>
                <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
                  Drafts Awaiting Review
                </h2>
              </div>
              <span className="text-xs font-semibold text-bloom-evaluate dark:text-amber-300 tabular-nums">
                {pendingCount} Pending
              </span>
            </div>
            <div className="space-y-3">
              {drafts.map((draft) => {
                const isPublished = draft.status === 'published';
                return (
                  <div
                    key={draft.id}
                    className="p-3.5 rounded-xl bg-surface-container-lowest/75 dark:bg-slate-800/75 border border-outline-variant/40 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('studio')}
                          className="text-base font-semibold text-on-surface dark:text-slate-100 hover:text-unikl-royal dark:hover:text-inverse-primary text-left"
                        >
                          {draft.title}
                        </button>
                        <span className="text-xs font-medium text-bloom-evaluate dark:text-amber-300">
                          {isPublished ? '· Published' : '· AI-generated, please review'}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant dark:text-slate-400">
                        {draft.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isPublished}
                      onClick={() => onApproveDraft(draft.id)}
                      className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                        isPublished
                          ? 'bg-secondary-container text-on-secondary-container dark:bg-teal-950 dark:text-teal-200 cursor-default'
                          : 'bg-primary-container hover:bg-unikl-royal text-on-primary'
                      }`}
                    >
                      {isPublished ? 'Published' : 'Approve & Publish'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* (2) Upcoming Sessions */}
        <div className="lg:col-span-4 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary dark:text-inverse-primary">
                  calendar_today
                </span>
                <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
                  Upcoming Sessions
                </h2>
              </div>
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                This Week
              </span>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-surface-container-lowest/80 dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700 shadow-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-on-primary-fixed dark:text-inverse-primary">
                    ITT-302 · Bachelor
                  </span>
                  <span className="text-xs font-semibold text-unikl-royal dark:text-blue-300">
                    Today, 10:00 AM
                  </span>
                </div>
                <h3 className="text-base font-semibold text-on-surface dark:text-slate-100">
                  Connectivity &amp; Networks for IoT
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">location_on</span>
                  <span>IoT Lab 2, Level 3 · 42 Students</span>
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-lowest/75 dark:bg-slate-800/70 border border-outline-variant/40 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-on-secondary-container dark:text-teal-300">
                    ITT-302 · Diploma
                  </span>
                  <span className="text-xs font-semibold text-secondary dark:text-teal-300">
                    Thu, 2:30 PM
                  </span>
                </div>
                <h3 className="text-base font-semibold text-on-surface dark:text-slate-100">
                  Connectivity &amp; Networks for IoT
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">videocam</span>
                  <span>Hybrid · NetClass Live + Room B204</span>
                </p>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowTimetable(true)}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-unikl-royal dark:text-inverse-primary hover:underline self-start"
          >
            <span>View full timetable</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        {/* (3) Class Alerts */}
        <div className="lg:col-span-3 glass-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-bloom-create dark:text-red-400">
                  warning
                </span>
                <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
                  Class Alerts
                </h2>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-error-container/50 dark:bg-red-950/40 border border-error/20 dark:border-red-800/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-on-error-container dark:text-red-200">
                    Students at Risk
                  </span>
                  <span className="text-lg font-bold text-error dark:text-red-300 tabular-nums">
                    5
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant dark:text-slate-300">
                  Scored below 50% in consecutive lab quizzes.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-lowest/80 dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700">
                <p className="text-xs font-semibold text-on-surface-variant dark:text-slate-400 mb-2">
                  Most-Missed Topics
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface dark:text-slate-100">Subnetting VLSM</span>
                    <span className="font-semibold text-bloom-create dark:text-red-300 tabular-nums">
                      41% avg
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface dark:text-slate-100">MQTT QoS 2</span>
                    <span className="font-semibold text-bloom-evaluate dark:text-amber-300 tabular-nums">
                      54% avg
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRemedialSent(true)}
            className={`mt-4 w-full py-2.5 rounded-xl border text-sm font-semibold transition-all ${
              remedialSent
                ? 'bg-secondary-container text-on-secondary-container border-secondary/30 dark:bg-teal-950 dark:text-teal-200'
                : 'bg-surface-container-lowest/85 dark:bg-slate-800 border-outline-variant dark:border-slate-700 text-primary dark:text-inverse-primary hover:bg-surface-container dark:hover:bg-slate-700'
            }`}
          >
            {remedialSent ? 'Remedial Pack Sent (5 Students)' : 'Send Remedial Pack'}
          </button>
        </div>
      </section>

      {/* Bottom Section: Topic-Level Analytics & CLO Attainment */}
      <section className="glass-card rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-primary dark:text-white">
              Topic-Level Analytics
            </h2>
            <p className="text-sm text-on-surface-variant dark:text-slate-300">
              Class quiz averages across ITT-302 modules and Course Learning Outcome (CLO) attainment
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="text-bloom-remember dark:text-slate-300">CLO1: 86%</span>
            <span className="text-outline-variant">·</span>
            <span className="text-bloom-understand dark:text-sky-300">CLO2: 81%</span>
            <span className="text-outline-variant">·</span>
            <span className="text-bloom-apply dark:text-teal-300">CLO3: 74%</span>
            <span className="text-outline-variant">·</span>
            <span className="text-bloom-analyse dark:text-purple-300">CLO4: 79%</span>
            <span className="text-outline-variant">·</span>
            <span className="text-bloom-evaluate dark:text-amber-300">CLO5: 84%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-4 rounded-xl bg-surface-container-lowest/75 dark:bg-slate-800/75 border border-outline-variant/40 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-semibold text-on-surface dark:text-slate-100">
                Module 1: Networking Protocols
              </span>
              <span className="text-lg font-bold text-unikl-royal dark:text-inverse-primary tabular-nums">
                84%
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-container dark:bg-slate-700 overflow-hidden">
              <div className="h-full rounded-full bg-unikl-royal" style={{ width: '84%' }} />
            </div>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-2">
              OSI Model, TCP/UDP, IP Addressing
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-lowest/75 dark:bg-slate-800/75 border border-outline-variant/40 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-semibold text-on-surface dark:text-slate-100">
                Module 2: Data Link &amp; Network
              </span>
              <span className="text-lg font-bold text-bloom-evaluate dark:text-amber-300 tabular-nums">
                69%
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-container dark:bg-slate-700 overflow-hidden">
              <div className="h-full rounded-full bg-bloom-evaluate" style={{ width: '69%' }} />
            </div>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-2">
              MAC, VLANs, Subnetting VLSM
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-lowest/75 dark:bg-slate-800/75 border border-outline-variant/40 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-semibold text-on-surface dark:text-slate-100">
                Module 3: HTTP &amp; MQTT
              </span>
              <span className="text-lg font-bold text-bloom-apply dark:text-teal-300 tabular-nums">
                82%
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-container dark:bg-slate-700 overflow-hidden">
              <div className="h-full rounded-full bg-bloom-apply" style={{ width: '82%' }} />
            </div>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-2">
              REST APIs, CoAP, MQTT Brokers &amp; QoS
            </p>
          </div>
        </div>
      </section>

      {/* Timetable Modal */}
      {showTimetable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                Weekly Teaching Timetable — UniKL BMI
              </h3>
              <button
                type="button"
                onClick={() => setShowTimetable(false)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="divide-y divide-outline-variant/30 dark:divide-slate-700 text-sm">
              {[
                { day: 'Tuesday · 10:00 AM – 12:00 PM', course: 'ITT-302 Bachelor (42 students)', room: 'IoT Lab 2, Level 3' },
                { day: 'Wednesday · 9:00 AM – 11:00 AM', course: 'BITE 2043 Lecture (42 students)', room: 'Lecture Hall 4' },
                { day: 'Thursday · 2:30 PM – 4:30 PM', course: 'ITT-302 Diploma (42 students)', room: 'Hybrid · NetClass Live + Room B204' },
                { day: 'Friday · 3:00 PM – 4:00 PM', course: 'Consultation & Remedial Clinic', room: 'Staff Room 3B / NetClass' },
              ].map((slot) => (
                <div key={slot.day} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <p className="font-semibold text-primary dark:text-inverse-primary">{slot.day}</p>
                    <p className="text-on-surface-variant dark:text-slate-300">{slot.course}</p>
                  </div>
                  <span className="text-xs font-medium text-secondary dark:text-teal-300">{slot.room}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
