import React, { useMemo, useState } from 'react';
import { BloomLevel, QuestionItem } from '../types';

interface QuestionBankViewProps {
  questions: QuestionItem[];
  onUpdateQuestion: (updated: QuestionItem) => void;
  onAddQuestion: (newQ: QuestionItem) => void;
}

const SYLLABUS_MODULES = [
  {
    id: 'mod-1',
    title: 'Module 1: Networking Protocols',
    count: '12 Qs',
    topics: [
      { code: 'Module 1', label: '1.1 OSI vs TCP/IP Stack', clo: 'CLO1' },
      { code: 'Module 1', label: '1.2 HTTP/HTTPS & RESTful IoT', clo: 'CLO2' },
    ],
  },
  {
    id: 'mod-2',
    title: 'Module 2: Data Link & Network Layer',
    count: '18 Qs',
    topics: [
      { code: 'Topic 2.5', label: 'Topic 2.5: IPv4 Subnetting', clo: 'CLO3' },
      { code: 'Module 2', label: '2.6 6LoWPAN & IPv6 Addressing', clo: 'CLO4' },
    ],
  },
  {
    id: 'mod-3',
    title: 'Module 3: Session/Application Layer',
    count: '15 Qs',
    topics: [
      { code: 'Topic 3.3', label: 'Topic 3.3: MQTT Fundamentals', clo: 'CLO4' },
      { code: 'Module 3', label: '3.4 CoAP & Constrained REST', clo: 'CLO5' },
    ],
  },
];

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  questions,
  onUpdateQuestion,
  onAddQuestion,
}) => {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'mod-1': true,
    'mod-2': true,
    'mod-3': true,
  });
  const [filterTopic, setFilterTopic] = useState('all');
  const [filterBloom, setFilterBloom] = useState('all');
  const [filterClo, setFilterClo] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');

  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [assembledQuiz, setAssembledQuiz] = useState<QuestionItem[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchTopic = filterTopic === 'all' || q.topic === filterTopic;
      const matchBloom = filterBloom === 'all' || q.bloom === filterBloom;
      const matchClo = filterClo === 'all' || q.clo === filterClo;
      const matchDiff = filterDiff === 'all' || String(q.difficulty) === filterDiff;
      return matchTopic && matchBloom && matchClo && matchDiff;
    });
  }, [questions, filterTopic, filterBloom, filterClo, filterDiff]);

  const handleExport = () => {
    const mdLines = [
      '# ITT-302 Connectivity & Networks for IoT — Question Bank',
      '',
      ...filteredQuestions.map(
        (q, i) =>
          `## Q${i + 1}. [${q.clo} | ${q.bloom} | Difficulty ${q.difficulty}/5] ${q.topicLabel}\n${q.prompt}\n- **Type:** ${q.type}\n- **Reference Answer:** ${q.answerHint || 'N/A'}\n`
      ),
    ].join('\n');

    const blob = new Blob([mdLines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unikl-bmi-itt302-question-bank.md';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Question Bank to Moodle-ready Markdown.');
  };

  const handleAssembleBlueprint = () => {
    const pick = [...questions].sort((a, b) => a.clo.localeCompare(b.clo));
    setAssembledQuiz(pick);
    showToast(`Auto-assembled ${pick.length}-question quiz matching CLO1–CLO5 blueprint.`);
  };

  const getBloomTextColor = (bloom: BloomLevel) => {
    switch (bloom) {
      case 'Apply':
        return 'text-bloom-apply dark:text-teal-300';
      case 'Analyse':
        return 'text-bloom-analyse dark:text-purple-300';
      case 'Understand':
        return 'text-bloom-understand dark:text-sky-300';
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
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
            Course Builder &amp; Assessment
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-primary dark:text-white">
            Question Bank &amp; Assessment Blueprint
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-primary dark:text-inverse-primary text-sm font-medium border border-primary-container/40 dark:border-slate-700 hover:bg-surface-container-lowest transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export Moodle XML / Markdown</span>
          </button>
          <button
            type="button"
            onClick={handleAssembleBlueprint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal shadow-sm transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">auto_fix_high</span>
            <span>Auto-Assemble Quiz by Blueprint</span>
          </button>
        </div>
      </div>

      {/* 12-Column Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Tree: Course Structure (4 cols) */}
        <section className="lg:col-span-4 glass-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
            <div>
              <span className="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400 tracking-wider uppercase">
                Course Syllabus Tree
              </span>
              <h2 className="text-base font-semibold text-primary dark:text-white mt-0.5">
                Connectivity &amp; Networks for IoT
              </h2>
            </div>
            <span className="text-xs font-semibold text-primary dark:text-inverse-primary tabular-nums">
              18 Topics
            </span>
          </div>

          <div className="space-y-3">
            {SYLLABUS_MODULES.map((mod) => {
              const isExpanded = expandedModules[mod.id];
              return (
                <div
                  key={mod.id}
                  className="rounded-xl bg-surface-container-lowest/70 dark:bg-slate-800/70 border border-outline-variant/40 dark:border-slate-700 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                    }
                    className="w-full flex items-center justify-between p-3 text-left hover:bg-surface-container/60 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`material-symbols-outlined text-primary dark:text-inverse-primary transition-transform duration-200 ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      >
                        chevron_right
                      </span>
                      <span className="text-sm font-semibold text-on-surface dark:text-white truncate">
                        {mod.title}
                      </span>
                    </div>
                    <span className="text-xs text-on-surface-variant dark:text-slate-400 shrink-0 ml-2 tabular-nums">
                      {mod.count}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-3 space-y-1.5 border-t border-outline-variant/30 dark:border-slate-700 pt-2">
                      {mod.topics.map((t) => {
                        const isSelected = filterTopic === t.code;
                        return (
                          <button
                            key={t.label}
                            type="button"
                            onClick={() =>
                              setFilterTopic((curr) => (curr === t.code ? 'all' : t.code))
                            }
                            className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${
                              isSelected
                                ? 'bg-surface-container/85 dark:bg-slate-700 text-primary dark:text-inverse-primary font-semibold'
                                : 'hover:bg-surface-container/70 dark:hover:bg-slate-700/60 text-on-surface dark:text-slate-200'
                            }`}
                          >
                            <span className="text-sm truncate">{t.label}</span>
                            <span className="text-xs font-semibold text-on-surface-variant dark:text-slate-400 shrink-0 ml-2">
                              {t.clo}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Right Area: Question Bank (8 cols) */}
        <section className="lg:col-span-8 space-y-5">
          {/* Filter Bar */}
          <div className="glass-card rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              <div>
                <label
                  htmlFor="filter-topic"
                  className="block text-xs font-semibold text-on-surface-variant dark:text-slate-400 mb-1"
                >
                  Topic
                </label>
                <select
                  id="filter-topic"
                  value={filterTopic}
                  onChange={(e) => setFilterTopic(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 px-3 py-2"
                >
                  <option value="all">All Topics</option>
                  <option value="Topic 2.5">2.5 IPv4 Subnetting</option>
                  <option value="Topic 3.3">3.3 MQTT Fundamentals</option>
                  <option value="Module 1">1.2 HTTP/HTTPS</option>
                  <option value="Module 2">2.6 6LoWPAN &amp; IPv6</option>
                  <option value="Module 3">3.4 CoAP &amp; REST</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="filter-bloom"
                  className="block text-xs font-semibold text-on-surface-variant dark:text-slate-400 mb-1"
                >
                  Bloom&apos;s Level
                </label>
                <select
                  id="filter-bloom"
                  value={filterBloom}
                  onChange={(e) => setFilterBloom(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 px-3 py-2"
                >
                  <option value="all">All Levels</option>
                  <option value="Understand">Understand (C2)</option>
                  <option value="Apply">Apply (C3)</option>
                  <option value="Analyse">Analyse (C4)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="filter-clo"
                  className="block text-xs font-semibold text-on-surface-variant dark:text-slate-400 mb-1"
                >
                  CLO
                </label>
                <select
                  id="filter-clo"
                  value={filterClo}
                  onChange={(e) => setFilterClo(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 px-3 py-2"
                >
                  <option value="all">All CLOs (CLO1–CLO5)</option>
                  <option value="CLO1">CLO1</option>
                  <option value="CLO2">CLO2</option>
                  <option value="CLO3">CLO3</option>
                  <option value="CLO4">CLO4</option>
                  <option value="CLO5">CLO5</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="filter-diff"
                  className="block text-xs font-semibold text-on-surface-variant dark:text-slate-400 mb-1"
                >
                  Difficulty (1–5)
                </label>
                <select
                  id="filter-diff"
                  value={filterDiff}
                  onChange={(e) => setFilterDiff(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 px-3 py-2"
                >
                  <option value="all">Any Difficulty</option>
                  <option value="2">2 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="5">5 Stars</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
                Showing {filteredQuestions.length} of {questions.length} questions
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsNewModal(true);
                  setEditingQuestion({
                    id: `q-${Date.now()}`,
                    topic: 'Topic 3.3',
                    topicLabel: 'Topic 3.3 • MQTT Fundamentals',
                    bloom: 'Apply',
                    clo: 'CLO4',
                    difficulty: 3,
                    type: 'Multiple Choice (4 Options)',
                    prompt: '',
                    reviewed: false,
                    answerHint: '',
                  });
                }}
                className="text-xs font-semibold text-primary dark:text-inverse-primary hover:underline flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Add Question
              </button>
            </div>
          </div>

          {/* Question Cards List */}
          <div className="space-y-4">
            {filteredQuestions.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center space-y-3">
                <p className="text-base font-semibold text-primary dark:text-white">
                  No questions match the current filters
                </p>
                <p className="text-sm text-on-surface-variant dark:text-slate-400">
                  Reset the Topic, Bloom, CLO, or Difficulty filters to view all blueprint items.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterTopic('all');
                    setFilterBloom('all');
                    setFilterClo('all');
                    setFilterDiff('all');
                  }}
                  className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredQuestions.map((q) => (
                <article
                  key={q.id}
                  className="glass-card glass-card-hover rounded-xl p-5 transition-all duration-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className={getBloomTextColor(q.bloom)}>{q.bloom}</span>
                      <span className="text-outline-variant">·</span>
                      <span className="text-on-surface dark:text-slate-200">{q.clo}</span>
                      <span className="text-outline-variant">·</span>
                      <span className="text-on-surface-variant dark:text-slate-400 font-normal">
                        {q.topicLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div
                        aria-label={`Difficulty ${q.difficulty} out of 5`}
                        className="flex items-center text-bloom-evaluate"
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`material-symbols-outlined text-[17px] ${
                              star <= q.difficulty
                                ? 'material-symbols-filled'
                                : 'text-outline-variant dark:text-slate-600'
                            }`}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          q.reviewed
                            ? 'text-on-secondary-container dark:text-teal-300'
                            : 'text-bloom-evaluate dark:text-amber-300'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          {q.reviewed ? 'check_circle' : 'pending'}
                        </span>
                        {q.reviewed ? 'Reviewed' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <p className="text-base text-on-surface dark:text-slate-100 font-medium mb-3">
                    {q.prompt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-400 pt-3 border-t border-outline-variant/30 dark:border-slate-700">
                    <span>Type: {q.type}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewModal(false);
                        setEditingQuestion({ ...q });
                      }}
                      className="text-primary dark:text-inverse-primary font-semibold hover:underline"
                    >
                      Edit Question
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Edit / Add Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingQuestion.prompt.trim()) return;
              if (isNewModal) {
                onAddQuestion(editingQuestion);
                showToast('Added new question to Question Bank.');
              } else {
                onUpdateQuestion(editingQuestion);
                showToast('Updated question in Question Bank.');
              }
              setEditingQuestion(null);
            }}
            className="glass-elevated rounded-xl max-w-xl w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                {isNewModal ? 'Add New Question' : 'Edit Question'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                  Bloom&apos;s Level
                </label>
                <select
                  value={editingQuestion.bloom}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, bloom: e.target.value as BloomLevel })
                  }
                  className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm px-2.5 py-2"
                >
                  {['Remember', 'Understand', 'Apply', 'Analyse', 'Evaluate', 'Create'].map(
                    (b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                  CLO
                </label>
                <select
                  value={editingQuestion.clo}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, clo: e.target.value })
                  }
                  className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm px-2.5 py-2"
                >
                  {['CLO1', 'CLO2', 'CLO3', 'CLO4', 'CLO5'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                  Difficulty (1–5)
                </label>
                <select
                  value={editingQuestion.difficulty}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      difficulty: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm px-2.5 py-2"
                >
                  {[1, 2, 3, 4, 5].map((d) => (
                    <option key={d} value={d}>
                      {d} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant dark:text-slate-400 mb-1">
                Question Prompt
              </label>
              <textarea
                rows={3}
                required
                value={editingQuestion.prompt}
                onChange={(e) =>
                  setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                }
                placeholder="Enter IoT assessment question..."
                className="w-full rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 text-sm p-3"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-on-surface dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={editingQuestion.reviewed}
                onChange={(e) =>
                  setEditingQuestion({ ...editingQuestion, reviewed: e.target.checked })
                }
                className="rounded border-outline-variant text-primary-container"
              />
              <span>Mark as Lecturer Reviewed</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-lg border border-outline-variant dark:border-slate-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal"
              >
                Save Question
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Auto-Assembled Quiz Blueprint Modal */}
      {assembledQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <div>
                <h3 className="text-lg font-display font-bold text-primary dark:text-white">
                  Auto-Assembled Assessment Blueprint
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Balanced across CLO1–CLO5 and Bloom&apos;s C2–C4
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssembledQuiz(null)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3">
              {assembledQuiz.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-lg bg-surface-container-low/80 dark:bg-slate-800/80 border border-outline-variant/40 dark:border-slate-700"
                >
                  <p className="text-xs font-semibold text-primary dark:text-inverse-primary mb-1">
                    Q{idx + 1} · {q.clo} · {q.bloom}
                  </p>
                  <p className="text-sm text-on-surface dark:text-slate-100">{q.prompt}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal"
              >
                Export Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 glass-elevated rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-primary dark:text-white">
          <span className="material-symbols-outlined text-secondary dark:text-teal-300">
            check_circle
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
