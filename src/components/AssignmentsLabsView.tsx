import React, { useMemo, useState } from 'react';
import { LabAssignment, LabSubmission, NavTab } from '../types';

interface AssignmentsLabsViewProps {
  labs: LabAssignment[];
  submissions: LabSubmission[];
  onAddLab: (lab: LabAssignment) => void;
  onUpdateSubmission: (sub: LabSubmission) => void;
  onNavigate: (tab: NavTab) => void;
}

export const AssignmentsLabsView: React.FC<AssignmentsLabsViewProps> = ({
  labs,
  submissions,
  onAddLab,
  onUpdateSubmission,
  onNavigate,
}) => {
  const [moduleFilter, setModuleFilter] = useState('All Modules');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedLabId, setSelectedLabId] = useState(labs[0]?.id ?? 'lab-4');
  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id ?? 'sub-haziq');
  const [isDraftingAi, setIsDraftingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [rubricModalLab, setRubricModalLab] = useState<LabAssignment | null>(null);
  const [createLabOpen, setCreateLabOpen] = useState(false);
  const [newLabTitle, setNewLabTitle] = useState('');
  const [newLabDesc, setNewLabDesc] = useState('');

  const filteredLabs = useMemo(() => {
    return labs.filter((l) => {
      const mMatch = moduleFilter === 'All Modules' || l.module === moduleFilter;
      const sMatch = statusFilter === 'All Statuses' || l.status === statusFilter;
      return mMatch && sMatch;
    });
  }, [labs, moduleFilter, statusFilter]);

  const activeSub =
    submissions.find((s) => s.id === selectedSubId) ?? submissions[0];

  const totalScore = activeSub.rubric.reduce((acc, r) => acc + r.score, 0);
  const maxScore = activeSub.rubric.reduce((acc, r) => acc + r.maxScore, 0);

  const handleScoreChange = (idx: number, delta: number) => {
    const nextRubric = activeSub.rubric.map((item, i) => {
      if (i !== idx) return item;
      const nextScore = Math.max(0, Math.min(item.maxScore, item.score + delta));
      return { ...item, score: nextScore };
    });
    onUpdateSubmission({ ...activeSub, rubric: nextRubric });
  };

  const handleRegenerateFeedback = async () => {
    setIsDraftingAi(true);
    setAiError(null);
    const lab = labs.find((l) => l.id === activeSub.labId) ?? labs[0];
    try {
      const response = await fetch('/api/ai/draft-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: activeSub.studentName,
          labTitle: lab?.title || 'IoT Lab',
          scores: activeSub.rubric,
          notes: activeSub.simulatorPreset,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to draft feedback');
      }
      if (data.feedback) {
        onUpdateSubmission({ ...activeSub, aiFeedback: data.feedback });
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not reach AI feedback service.');
    } finally {
      setIsDraftingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Content Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
            ITT-302 · Connectivity &amp; Networks for IoT · Semester Sept 2025
          </p>
          <h1 className="font-display text-3xl font-bold text-primary dark:text-white">
            Assignments &amp; Labs
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant/70 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm font-medium text-on-surface dark:text-slate-100"
          >
            <option>All Modules</option>
            <option>Module 1: IoT Architecture</option>
            <option>Module 2: IPv4 &amp; Subnetting</option>
            <option>Module 3: MQTT &amp; CoAP</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant/70 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm font-medium text-on-surface dark:text-slate-100"
          >
            <option>All Statuses</option>
            <option>Active</option>
            <option>Pending Review</option>
            <option>Upcoming</option>
          </select>
          <button
            type="button"
            onClick={() => setCreateLabOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold shadow-sm transition-all whitespace-nowrap"
          >
            <span>+ Create Lab Sheet</span>
          </button>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Column: Lab & Assignment Cards */}
        <div className="lg:col-span-7 space-y-6">
          {filteredLabs.map((lab) => {
            const isSelected = selectedLabId === lab.id;
            const pct = Math.round((lab.submittedCount / lab.totalStudents) * 100);
            return (
              <article
                key={lab.id}
                onClick={() => setSelectedLabId(lab.id)}
                className={`glass-card glass-card-hover rounded-xl p-6 cursor-pointer transition-all ${
                  isSelected
                    ? 'ring-2 ring-primary-container/30 dark:ring-inverse-primary/30'
                    : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {lab.simulatorBased && (
                      <>
                        <span className="inline-flex items-center gap-1 text-on-secondary-container dark:text-teal-300">
                          <span className="material-symbols-outlined text-[15px]">memory</span>
                          Simulator-Based
                        </span>
                        <span className="text-outline-variant">·</span>
                      </>
                    )}
                    {lab.status === 'Upcoming' && (
                      <>
                        <span className="text-on-primary-fixed-variant dark:text-sky-300">
                          Upcoming
                        </span>
                        <span className="text-outline-variant">·</span>
                      </>
                    )}
                    <span className="text-on-surface-variant dark:text-slate-300">{lab.clo}</span>
                    <span className="text-outline-variant">·</span>
                    <span className="text-bloom-apply dark:text-teal-300">{lab.bloom}</span>
                  </div>
                  <span className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {lab.dueDate}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-primary dark:text-white mb-2">
                  {lab.title}
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-slate-300 mb-4">
                  {lab.description}
                </p>

                {/* Progress Bar */}
                <div className="mb-5">
                  <div className="flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-400 mb-1.5 tabular-nums">
                    <span>
                      {lab.submittedCount}/{lab.totalStudents} submitted · {pct}% ·{' '}
                      <strong className="text-on-tertiary-container dark:text-amber-300">
                        {lab.pendingReview} pending review
                      </strong>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full ${lab.progressColor} rounded-full`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLabId(lab.id);
                      const matching = submissions.find((s) => s.labId === lab.id);
                      if (matching) setSelectedSubId(matching.id);
                    }}
                    className="px-4 py-2 rounded-lg bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold transition-all whitespace-nowrap"
                  >
                    Grade Submissions
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRubricModalLab(lab);
                    }}
                    className="px-4 py-2 rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-primary-container/40 dark:border-slate-600 text-primary-container dark:text-inverse-primary hover:bg-surface-container dark:hover:bg-slate-700 text-sm font-medium transition-all whitespace-nowrap"
                  >
                    View Rubric
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Column: Submission Review & Rubric Grading Panel */}
        <aside className="lg:col-span-5 glass-elevated rounded-xl p-6 lg:sticky lg:top-20 space-y-5">
          {/* Submission Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-surface-container/70 dark:bg-slate-800 overflow-x-auto">
            {submissions.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubId(sub.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
                  activeSub.id === sub.id
                    ? 'bg-white dark:bg-slate-700 text-primary dark:text-white shadow-xs'
                    : 'text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white'
                }`}
              >
                {sub.studentName.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>

          {/* Student Header */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline-variant/40 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-sm font-bold shrink-0">
                {activeSub.studentInitials}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary dark:text-white">
                  {activeSub.studentName}
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
                  ID: {activeSub.studentId} · Submission Review
                </p>
              </div>
            </div>
            <span
              className={`text-xs font-semibold shrink-0 ${
                activeSub.status === 'Approved'
                  ? 'text-secondary dark:text-teal-300'
                  : 'text-on-tertiary-fixed-variant dark:text-amber-300'
              }`}
            >
              {activeSub.status}
            </span>
          </div>

          {/* Submitted Simulator State Card */}
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="w-full text-left p-3.5 rounded-xl bg-surface-container-low/80 dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700 flex items-center justify-between gap-3 hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-secondary-container/70 dark:bg-teal-950 text-on-secondary-container dark:text-teal-300 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">settings_ethernet</span>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                  Submitted Simulator State
                </p>
                <p className="text-sm font-semibold text-primary dark:text-white truncate">
                  {activeSub.simulatorPreset}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-primary dark:text-inverse-primary shrink-0">
              open_in_new
            </span>
          </button>

          {/* Simulator Telemetry Screenshot Preview Card */}
          <div className="rounded-xl overflow-hidden border border-outline-variant/40 dark:border-slate-700 bg-surface-container-lowest/80 dark:bg-slate-900">
            <div className="px-3.5 py-2.5 border-b border-outline-variant/30 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-semibold text-primary dark:text-white">
                Simulator Telemetry Screenshot
              </span>
              <span className="text-[11px] text-on-surface-variant dark:text-slate-400">
                {activeSub.capturedAt}
              </span>
            </div>
            <div className="p-2">
              <img
                src={activeSub.screenshotUrl}
                alt="MQTT QoS 2 network simulation telemetry screenshot"
                referrerPolicy="no-referrer"
                className="w-full h-40 object-cover rounded-lg bg-slate-100 dark:bg-slate-800"
              />
            </div>
          </div>

          {/* Rubric Grading Criteria Table */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-sm font-semibold text-primary dark:text-white">
                Rubric Grading Criteria
              </h4>
              <span className="text-xs font-bold text-on-primary-fixed dark:text-inverse-primary tabular-nums">
                Total: {totalScore} / {maxScore}
              </span>
            </div>
            <div className="rounded-xl border border-outline-variant/40 dark:border-slate-700 overflow-hidden bg-surface-container-lowest/75 dark:bg-slate-800/75">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-outline-variant/30 dark:divide-slate-700 text-sm">
                  {activeSub.rubric.map((crit, idx) => (
                    <tr key={crit.name} className="hover:bg-surface-container-low/60 dark:hover:bg-slate-800">
                      <td className="px-3.5 py-2.5 text-on-surface dark:text-slate-200">
                        {crit.name}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="inline-flex items-center gap-2 tabular-nums">
                          <button
                            type="button"
                            aria-label={`Decrease ${crit.name}`}
                            onClick={() => handleScoreChange(idx, -1)}
                            className="w-6 h-6 rounded border border-outline-variant/50 dark:border-slate-600 text-xs font-bold hover:bg-surface-container dark:hover:bg-slate-700"
                          >
                            -
                          </button>
                          <span className="font-semibold text-primary dark:text-white min-w-[44px] text-center">
                            {crit.score} / {crit.maxScore}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${crit.name}`}
                            onClick={() => handleScoreChange(idx, 1)}
                            className="w-6 h-6 rounded border border-outline-variant/50 dark:border-slate-600 text-xs font-bold hover:bg-surface-container dark:hover:bg-slate-700"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI-Drafted Feedback */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="ai-feedback"
                className="flex items-center gap-1.5 text-sm font-medium text-primary dark:text-white"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary dark:text-teal-300">
                  auto_awesome
                </span>
                <span>AI-Drafted Feedback</span>
              </label>
              <button
                type="button"
                disabled={isDraftingAi}
                onClick={handleRegenerateFeedback}
                className="text-xs font-semibold text-unikl-royal dark:text-inverse-primary hover:underline disabled:opacity-50"
              >
                {isDraftingAi ? 'Drafting...' : 'Regenerate with AI'}
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-error dark:text-red-300 mb-1.5">{aiError}</p>
            )}
            <textarea
              id="ai-feedback"
              rows={3}
              value={activeSub.aiFeedback}
              onChange={(e) =>
                onUpdateSubmission({ ...activeSub, aiFeedback: e.target.value })
              }
              className="w-full rounded-xl bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant/70 dark:border-slate-700 p-3 text-sm text-on-surface dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-container/30"
            />
          </div>

          {/* Primary Full-Width CTA Button */}
          <button
            type="button"
            onClick={() => onUpdateSubmission({ ...activeSub, status: 'Approved' })}
            className={`w-full py-3 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 ${
              activeSub.status === 'Approved'
                ? 'bg-secondary text-on-secondary'
                : 'bg-primary-container hover:bg-unikl-royal text-on-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {activeSub.status === 'Approved' ? 'done_all' : 'check_circle'}
            </span>
            <span>
              {activeSub.status === 'Approved' ? 'Approved & Sent' : 'Approve & Send Mark'}
            </span>
          </button>

          {activeSub.status === 'Approved' && (
            <div className="p-3 rounded-xl bg-secondary-container/80 dark:bg-teal-950/60 text-on-secondary-container dark:text-teal-200 border border-secondary/20 text-xs font-medium text-center">
              Mark ({totalScore}/{maxScore}) and feedback approved &amp; sent to {activeSub.studentName}.
            </div>
          )}
        </aside>
      </div>

      {/* Rubric Modal */}
      {rubricModalLab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                Rubric: {rubricModalLab.title}
              </h3>
              <button
                type="button"
                onClick={() => setRubricModalLab(null)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-on-surface-variant dark:text-slate-300">
              <p>
                <strong className="text-on-surface dark:text-white">1. Protocol Configuration (10 pts):</strong>{' '}
                Correct broker port, topic hierarchy, and client keep-alive parameters.
              </p>
              <p>
                <strong className="text-on-surface dark:text-white">2. QoS / Architecture Analysis (10 pts):</strong>{' '}
                Accurate verification of packet handshakes or VLSM CIDR ranges under stress.
              </p>
              <p>
                <strong className="text-on-surface dark:text-white">3. Troubleshooting &amp; Documentation (10 pts):</strong>{' '}
                Clear telemetry evidence and engineering reflection.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Lab Sheet Modal */}
      {createLabOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newLabTitle.trim()) return;
              onAddLab({
                id: `lab-${Date.now()}`,
                title: newLabTitle.trim(),
                description:
                  newLabDesc.trim() || 'Practical IoT lab sheet with rubric criteria.',
                module: 'Module 3: MQTT & CoAP',
                clo: 'CLO4',
                bloom: 'Apply (C3)',
                dueDate: 'Due: 14 Nov, 11:59 PM',
                submittedCount: 0,
                totalStudents: 42,
                pendingReview: 0,
                status: 'Upcoming',
                simulatorBased: true,
                progressColor: 'bg-bloom-apply',
              });
              setNewLabTitle('');
              setNewLabDesc('');
              setCreateLabOpen(false);
            }}
            className="glass-elevated rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                Create Lab Sheet
              </h3>
              <button
                type="button"
                onClick={() => setCreateLabOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Lab Title
              </label>
              <input
                type="text"
                required
                value={newLabTitle}
                onChange={(e) => setNewLabTitle(e.target.value)}
                placeholder="e.g., Lab 5: CoAP Observe & Blockwise Transfer"
                className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Objectives &amp; Instructions
              </label>
              <textarea
                rows={3}
                value={newLabDesc}
                onChange={(e) => setNewLabDesc(e.target.value)}
                placeholder="Describe student tasks and simulator verification steps..."
                className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 p-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateLabOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant dark:border-slate-700 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal"
              >
                Create Lab
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
