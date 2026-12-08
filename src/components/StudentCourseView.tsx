import React, { useState } from 'react';
import { ASSETS, STUDENT_QUIZ_QUESTIONS } from '../data/initialData';
import { StudentNavSection, UserRole } from '../types';

interface StudentCourseViewProps {
  onChangeRole: (role: UserRole) => void;
}

export const StudentCourseView: React.FC<StudentCourseViewProps> = ({ onChangeRole }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<StudentNavSection>('learning');
  const [language, setLanguage] = useState<'en' | 'ms'>('en');

  // Quiz state
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('B');
  const [answeredCount, setAnsweredCount] = useState(1);

  // Embedded mini-simulator state
  const [simExpanded, setSimExpanded] = useState(false);
  const [simQos, setSimQos] = useState<0 | 1 | 2>(2);
  const [simDropped, setSimDropped] = useState(true);
  const [simStep, setSimStep] = useState(2);

  // Study Buddy AI drawer
  const [studyBuddyOpen, setStudyBuddyOpen] = useState(false);
  const [buddyQuestion, setBuddyQuestion] = useState('');
  const [buddyMessages, setBuddyMessages] = useState<
    { role: 'assistant' | 'user'; text: string }[]
  >([
    {
      role: 'assistant',
      text: 'Hi Haziq! Ask me anything about Week 9: MQTT Fundamentals, QoS 0/1/2, or topic wildcards (+ and #).',
    },
  ]);
  const [buddyLoading, setBuddyLoading] = useState(false);

  const currentQuestion = STUDENT_QUIZ_QUESTIONS[questionIdx];
  const selectedOption = currentQuestion.options.find((o) => o.id === selectedOptionId);
  const progressPct = Math.min(100, 72 + (answeredCount - 1) * 9);

  const handleSelectOption = (optId: string) => {
    setSelectedOptionId(optId);
  };

  const handleNextQuestion = () => {
    const nextIdx = (questionIdx + 1) % STUDENT_QUIZ_QUESTIONS.length;
    setQuestionIdx(nextIdx);
    setSelectedOptionId('');
    setAnsweredCount((c) => Math.min(10, c + 1));
  };

  const handleAskBuddy = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = buddyQuestion.trim();
    if (!q || buddyLoading) return;
    setBuddyMessages((prev) => [...prev, { role: 'user', text: q }]);
    setBuddyQuestion('');
    setBuddyLoading(true);
    try {
      const response = await fetch('/api/ai/study-buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          contextTopic: 'Week 9: MQTT Fundamentals',
          language: language === 'en' ? 'Simple English' : 'Bahasa Melayu',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to reach Study Buddy');
      }
      setBuddyMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer || 'Let me check that for you.' },
      ]);
    } catch (err) {
      setBuddyMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Could not reach Study Buddy right now.',
        },
      ]);
    } finally {
      setBuddyLoading(false);
    }
  };

  const navItems: { id: StudentNavSection; label: string; icon: string }[] = [
    { id: 'learning', label: 'My Learning', icon: 'menu_book' },
    { id: 'simulators', label: 'Simulators', icon: 'sensors' },
    { id: 'quizzes', label: 'Quizzes', icon: 'quiz' },
    { id: 'labs', label: 'Labs', icon: 'science' },
    { id: 'progress', label: 'Progress', icon: 'trending_up' },
  ];

  return (
    <div className="min-h-screen pb-24 antialiased">
      {/* TopAppBar */}
      <header className="flex justify-between items-center w-full px-4 sm:px-6 h-16 sticky top-0 z-40 bg-surface-container-lowest/80 dark:bg-slate-900/85 backdrop-blur-md shadow-sm border-b border-outline-variant/30 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-xl text-primary dark:text-inverse-primary hover:bg-surface-container dark:hover:bg-slate-800 transition-all"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <span className="font-display text-lg text-primary dark:text-white font-extrabold tracking-tight">
            NetClass BMI
          </span>
        </div>

        {/* Desktop Nav Cluster */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                activeNav === item.id
                  ? 'bg-primary-container text-on-primary'
                  : 'text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeRole('Lecturer')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-fixed/80 dark:bg-slate-800 text-on-primary-fixed dark:text-inverse-primary text-xs font-semibold hover:bg-primary-fixed transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
            <span>Switch to Lecturer</span>
          </button>
          <button
            type="button"
            aria-label="Study Buddy AI"
            onClick={() => setStudyBuddyOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container/75 dark:bg-teal-950 text-on-secondary-container dark:text-teal-200 hover:bg-secondary-container transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            <span className="text-xs font-semibold hidden sm:inline">Study Buddy</span>
          </button>
        </div>
      </header>

      {/* NavigationDrawer Overlay & Panel */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-primary/30 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 flex flex-col p-4 gap-2 rounded-r-xl h-full bg-surface-container-lowest/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl border-r border-outline-variant/40 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-outline-variant/30 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <img
                  src={ASSETS.studentAvatar}
                  alt="Haziq bin Ahmad"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-primary-fixed"
                />
                <div>
                  <p className="text-sm font-bold text-on-surface dark:text-white">
                    Haziq bin Ahmad
                  </p>
                  <p className="text-xs text-primary dark:text-inverse-primary font-semibold">
                    UniKL BMI
                  </p>
                  <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                    IoT Engineering Student
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <nav className="flex flex-col gap-1.5 flex-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setDrawerOpen(false);
                  }}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all text-left ${
                    activeNav === item.id
                      ? 'bg-secondary-container text-on-secondary-container dark:bg-teal-950 dark:text-teal-200'
                      : 'text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setStudyBuddyOpen(true);
                }}
                className="flex items-center gap-3 text-on-surface-variant dark:text-slate-300 px-4 py-3 rounded-xl hover:bg-surface-container dark:hover:bg-slate-800 text-sm font-semibold text-left"
              >
                <span className="material-symbols-outlined">smart_toy</span>
                <span>Study Buddy</span>
              </button>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="max-w-3xl mx-auto px-4 pt-5 flex flex-col gap-5">
        {/* Course Module Header & Progress */}
        <section className="glass-elevated rounded-xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="text-on-primary-fixed dark:text-inverse-primary">
                BITE 2043 · IoT
              </span>
              <span className="text-outline-variant">·</span>
              <span className="text-bloom-understand dark:text-sky-300">Understand</span>
            </div>
            <span className="text-on-surface-variant dark:text-slate-400">Year 2 · Haziq</span>
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary dark:text-white">
              Week 9: MQTT Fundamentals
            </h1>
            <p className="text-sm text-on-surface-variant dark:text-slate-300 mt-1">
              Publish-Subscribe architecture, Brokers, Topics &amp; QoS levels.
            </p>
          </div>
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-on-surface-variant dark:text-slate-400">
                Module Progress
              </span>
              <span className="text-sm text-primary dark:text-white font-bold tabular-nums">
                {progressPct}% complete
              </span>
            </div>
            <div className="w-full h-2.5 bg-surface-container-highest dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-container to-secondary rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </section>

        {(activeNav === 'learning' || activeNav === 'progress') && (
          <>
            {/* Card 1: Concise Lecture Notes with Simple English / Bahasa Melayu Toggle */}
            <section className="glass-surface rounded-xl p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary dark:text-inverse-primary">
                    menu_book
                  </span>
                  <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
                    Concise Lecture Notes
                  </h2>
                </div>
                <div
                  aria-label="Language toggle"
                  className="inline-flex p-1 rounded-xl bg-surface-container-high/80 dark:bg-slate-800"
                  role="group"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      language === 'en'
                        ? 'bg-primary-container text-on-primary shadow-sm'
                        : 'text-on-surface-variant dark:text-slate-300 hover:text-on-surface'
                    }`}
                  >
                    Simple English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ms')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      language === 'ms'
                        ? 'bg-primary-container text-on-primary shadow-sm'
                        : 'text-on-surface-variant dark:text-slate-300 hover:text-on-surface'
                    }`}
                  >
                    Bahasa Melayu
                  </button>
                </div>
              </div>

              {language === 'en' ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-on-surface dark:text-slate-200 leading-relaxed">
                    <strong>MQTT (Message Queuing Telemetry Transport)</strong> is a lightweight messaging protocol built for IoT devices with limited battery and bandwidth. Instead of devices talking directly to each other, they communicate through a central <strong>Broker</strong> using <strong>Topics</strong>.
                  </p>
                  <div className="p-3.5 rounded-xl bg-tertiary-fixed/40 dark:bg-amber-950/30 border border-tertiary-fixed-dim/40 flex items-start gap-3">
                    <span className="material-symbols-outlined text-on-tertiary-container dark:text-amber-300 mt-0.5">
                      lightbulb
                    </span>
                    <div>
                      <p className="text-xs font-bold text-on-tertiary-fixed dark:text-amber-200">
                        Real-World Analogy: YouTube Channel
                      </p>
                      <p className="text-sm text-on-tertiary-fixed-variant dark:text-slate-300 mt-0.5">
                        Think of a sensor as a YouTuber (<strong>Publisher</strong>) uploading videos to a channel (<strong>Topic</strong>). Your phone app is a <strong>Subscriber</strong>. YouTube&apos;s server (<strong>Broker</strong>) delivers the video only to people who subscribed to that channel!
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-on-surface dark:text-slate-200 leading-relaxed">
                    <strong>MQTT</strong> ialah protokol penghantaran mesej yang sangat ringan untuk peranti IoT yang mempunyai bateri dan internet terhad. Peranti tidak berhubung terus sesama sendiri, sebaliknya melalui satu pusat dipanggil <strong>Broker</strong> menggunakan <strong>Topik</strong>.
                  </p>
                  <div className="p-3.5 rounded-xl bg-tertiary-fixed/40 dark:bg-amber-950/30 border border-tertiary-fixed-dim/40 flex items-start gap-3">
                    <span className="material-symbols-outlined text-on-tertiary-container dark:text-amber-300 mt-0.5">
                      lightbulb
                    </span>
                    <div>
                      <p className="text-xs font-bold text-on-tertiary-fixed dark:text-amber-200">
                        Analogi Mudah: Saluran YouTube
                      </p>
                      <p className="text-sm text-on-tertiary-fixed-variant dark:text-slate-300 mt-0.5">
                        Bayangkan sensor sebagai YouTuber (<strong>Publisher</strong>) yang memuat naik video ke saluran tertentu (<strong>Topic</strong>). Aplikasi telefon anda ialah <strong>Subscriber</strong>. Pelayan YouTube (<strong>Broker</strong>) hanya menghantar video kepada mereka yang melanggan saluran itu!
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {(activeNav === 'learning' || activeNav === 'simulators' || activeNav === 'labs') && (
          /* Card 2: Embedded Interactive Simulator Card */
          <section className="glass-elevated rounded-xl p-5 flex flex-col gap-4 relative overflow-hidden">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-bloom-apply dark:text-teal-300 mb-2">
                <span className="material-symbols-outlined text-[15px]">sensors</span>
                Interactive Lab
              </span>
              <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
                Try MQTT QoS 2 Network Drop
              </h2>
              <p className="text-sm text-on-surface-variant dark:text-slate-300 mt-1">
                Simulate packet loss during the 4-way handshake and observe how QoS 2 guarantees{' '}
                <em>exactly-once</em> delivery.
              </p>
            </div>

            {/* Mini Visual Handshake Preview */}
            <div className="p-3.5 rounded-xl bg-surface-container-low/90 dark:bg-slate-800/90 border border-outline-variant/40 dark:border-slate-700 flex items-center justify-between gap-2 text-center">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">router</span>
                </div>
                <span className="text-[11px] font-semibold text-on-surface dark:text-slate-200">
                  Client
                </span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-1 px-2">
                <div className="w-full flex items-center justify-between text-xs text-primary dark:text-inverse-primary font-semibold">
                  <span>PUBLISH</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </div>
                <div className="w-full h-0.5 bg-primary/30 dark:bg-slate-600 relative">
                  {simDropped && (
                    <div
                      className="absolute right-1/3 -top-1.5 w-3 h-3 rounded-full bg-error animate-pulse"
                      title="Simulated Packet Drop"
                    />
                  )}
                </div>
                <div
                  className={`w-full flex items-center justify-between text-xs font-semibold ${
                    simDropped ? 'text-error dark:text-red-300' : 'text-secondary dark:text-teal-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>{simDropped ? 'PUBREC (Dropped!)' : 'PUBREC (Delivered)'}</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-lg bg-secondary text-on-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">dns</span>
                </div>
                <span className="text-[11px] font-semibold text-on-surface dark:text-slate-200">
                  Broker
                </span>
              </div>
            </div>

            {simExpanded && (
              <div className="p-4 rounded-xl bg-surface-container-lowest/90 dark:bg-slate-900 border border-outline-variant/50 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {([0, 1, 2] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          setSimQos(q);
                          setSimStep(0);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          simQos === q
                            ? 'bg-primary-container text-on-primary'
                            : 'bg-surface-container dark:bg-slate-800 text-on-surface-variant dark:text-slate-300'
                        }`}
                      >
                        QoS {q}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimDropped((d) => !d)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                      simDropped
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {simDropped ? 'Packet Drop: ON' : 'Packet Drop: OFF'}
                  </button>
                </div>
                <div className="text-xs text-on-surface-variant dark:text-slate-300 space-y-1">
                  <p>
                    <strong>Active Step:</strong>{' '}
                    {simQos === 0
                      ? 'PUBLISH (Fire-and-Forget)'
                      : simQos === 1
                      ? simStep % 2 === 0
                        ? '1. PUBLISH (Client → Broker)'
                        : '2. PUBACK (Broker → Client)'
                      : ['1. PUBLISH', '2. PUBREC', '3. PUBREL', '4. PUBCOMP'][simStep % 4]}
                  </p>
                  <p>
                    {simDropped && simQos === 2
                      ? 'With packet drop active, the sender keeps retrying with DUP=1 until PUBREC arrives, ensuring zero duplicate delivery.'
                      : 'Step through the handshake to inspect broker acknowledgment behavior.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSimStep((s) => s + 1)}
                  className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary text-xs font-semibold"
                >
                  Next Handshake Step
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSimExpanded((e) => !e)}
              className="w-full py-3 px-4 rounded-xl bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">play_circle</span>
              <span>{simExpanded ? 'Hide Inline Simulator' : 'Launch Simulator'}</span>
            </button>
          </section>
        )}

        {(activeNav === 'learning' || activeNav === 'quizzes') && (
          /* Card 3: Quick Practice Quiz Card */
          <section className="glass-surface rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary dark:text-inverse-primary">
                  quiz
                </span>
                <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
                  Quick Practice Quiz
                </h2>
              </div>
              <span className="text-xs font-bold text-primary dark:text-inverse-primary tabular-nums">
                Question {questionIdx + 4} of 10
              </span>
            </div>

            <p className="text-base font-semibold text-on-surface dark:text-white">
              {currentQuestion.prompt}
            </p>

            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isCorrectStyle = isSelected && opt.isCorrect;
                const isWrongStyle = isSelected && !opt.isCorrect;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all flex items-center justify-between gap-3 ${
                      isCorrectStyle
                        ? 'bg-secondary-container/50 dark:bg-teal-950/60 border-2 border-secondary text-on-surface dark:text-white font-semibold'
                        : isWrongStyle
                        ? 'bg-error-container/50 dark:bg-red-950/50 border-2 border-error text-on-surface dark:text-white font-semibold'
                        : 'bg-surface-container-lowest/85 dark:bg-slate-800 border border-outline-variant/60 dark:border-slate-700 text-on-surface dark:text-slate-200 hover:bg-surface-container dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        isCorrectStyle
                          ? 'text-secondary dark:text-teal-300 material-symbols-filled'
                          : isWrongStyle
                          ? 'text-error dark:text-red-300 material-symbols-filled'
                          : 'text-outline-variant dark:text-slate-500'
                      }`}
                    >
                      {isCorrectStyle
                        ? 'check_circle'
                        : isWrongStyle
                        ? 'cancel'
                        : 'radio_button_unchecked'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Banner */}
            {selectedOption && (
              <div
                className={`p-3.5 rounded-xl flex items-start gap-2.5 ${
                  selectedOption.isCorrect
                    ? 'bg-secondary-container/60 dark:bg-teal-950/60 border border-secondary/40 text-on-secondary-container dark:text-teal-200'
                    : 'bg-error-container/60 dark:bg-red-950/60 border border-error/40 text-on-error-container dark:text-red-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px] mt-0.5 material-symbols-filled">
                  {selectedOption.isCorrect ? 'verified' : 'error'}
                </span>
                <p className="text-sm">
                  {selectedOption.isCorrect
                    ? currentQuestion.correctFeedback
                    : currentQuestion.incorrectFeedback}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full py-3 px-4 rounded-xl bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <span>Next Question</span>
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </section>
        )}
      </main>

      {/* BottomNavBar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-2 py-2 rounded-t-xl bg-surface-container-lowest/90 dark:bg-slate-900/95 backdrop-blur-lg shadow-lg border-t border-outline-variant/30 dark:border-slate-800">
        {navItems.map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all ${
                active
                  ? 'bg-primary-container text-on-primary'
                  : 'text-on-surface-variant dark:text-slate-300'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  active ? 'material-symbols-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span className="text-[11px] font-semibold mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Study Buddy AI Modal */}
      {studyBuddyOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary dark:text-teal-300">
                  smart_toy
                </span>
                <h3 className="font-display text-lg font-bold text-primary dark:text-white">
                  NetClass Study Buddy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStudyBuddyOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
              {buddyMessages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl text-sm ${
                    m.role === 'user'
                      ? 'bg-primary-container text-on-primary ml-8'
                      : 'bg-surface-container-low dark:bg-slate-800 text-on-surface dark:text-slate-200 mr-6'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleAskBuddy} className="flex items-center gap-2">
              <input
                type="text"
                value={buddyQuestion}
                onChange={(e) => setBuddyQuestion(e.target.value)}
                placeholder="Ask about QoS 2, PUBREL, or wildcards..."
                className="flex-1 rounded-lg bg-surface-container-lowest dark:bg-slate-800 border border-outline-variant dark:border-slate-700 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={buddyLoading}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal disabled:opacity-50"
              >
                {buddyLoading ? '...' : 'Ask'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
