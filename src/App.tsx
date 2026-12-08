import { useEffect, useState } from 'react';
import { AiContentStudioView } from './components/AiContentStudioView';
import { AnalyticsView } from './components/AnalyticsView';
import { AppShell } from './components/AppShell';
import { AssignmentsLabsView } from './components/AssignmentsLabsView';
import { DashboardView } from './components/DashboardView';
import { MqttSimulatorView } from './components/MqttSimulatorView';
import { MyCoursesView } from './components/MyCoursesView';
import { QuestionBankView } from './components/QuestionBankView';
import { SettingsView } from './components/SettingsView';
import { StudentCourseView } from './components/StudentCourseView';
import {
  DEFAULT_SETTINGS,
  INITIAL_DRAFTS,
  INITIAL_LABS,
  INITIAL_QUESTIONS,
  INITIAL_SUBMISSIONS,
} from './data/initialData';
import {
  AppSettings,
  DraftItem,
  LabAssignment,
  LabSubmission,
  NavTab,
  QuestionItem,
  UserRole,
} from './types';

const SETTINGS_STORAGE_KEY = 'iot-teaching-studio-settings-v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [role, setRole] = useState<UserRole>('Lecturer');
  const [drafts, setDrafts] = useState<DraftItem[]>(INITIAL_DRAFTS);
  const [questions, setQuestions] = useState<QuestionItem[]>(INITIAL_QUESTIONS);
  const [labs, setLabs] = useState<LabAssignment[]>(INITIAL_LABS);
  const [submissions, setSubmissions] = useState<LabSubmission[]>(INITIAL_SUBMISSIONS);
  const [studioTopic, setStudioTopic] = useState('Topic 3.3: MQTT Fundamentals');
  const [isGeneratingPack, setIsGeneratingPack] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (settings.themeMode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }

    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    const blurPx =
      settings.glassIntensity === 1 ? '8px' : settings.glassIntensity === 2 ? '16px' : '24px';
    root.style.setProperty('--glass-blur', blurPx);

    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const handleApproveDraft = (id: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'published' } : d))
    );
  };

  const handleQuickGenerateWeek9 = () => {
    setIsGeneratingPack(true);
    setStudioTopic('Topic 3.3: MQTT Fundamentals');
    window.setTimeout(() => {
      setIsGeneratingPack(false);
      setActiveTab('studio');
    }, 300);
  };

  const handleExportAllData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      institution: settings.institution,
      programme: settings.programme,
      drafts,
      questions,
      labs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'netclass-bmi-course-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (role === 'Student') {
    return <StudentCourseView onChangeRole={setRole} />;
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      role={role}
      onChangeRole={setRole}
      lecturerName={settings.fullName}
      drafts={drafts}
      questions={questions}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          role={role}
          lecturerName={settings.fullName}
          drafts={drafts}
          onApproveDraft={handleApproveDraft}
          onNavigate={setActiveTab}
          onQuickGenerateWeek9={handleQuickGenerateWeek9}
          isGeneratingPack={isGeneratingPack}
        />
      )}

      {activeTab === 'courses' && (
        <MyCoursesView
          onNavigate={setActiveTab}
          onSelectStudioTopic={(topic) => setStudioTopic(topic)}
        />
      )}

      {activeTab === 'studio' && (
        <AiContentStudioView
          selectedTopic={studioTopic}
          onChangeTopic={setStudioTopic}
          defaultTargetLevel={settings.defaultTargetLevel}
          defaultMalaysianContext={settings.malaysianContextDefault}
          onPublishPack={(topic) => {
            setDrafts((prev) => [
              {
                id: `draft-${Date.now()}`,
                title: `Published Pack: ${topic.split(':')[0]}`,
                subtitle: `${topic} • Published to NetClass`,
                status: 'published',
                topicId: topic,
              },
              ...prev,
            ]);
          }}
        />
      )}

      {activeTab === 'simulator' && <MqttSimulatorView />}

      {activeTab === 'questions' && (
        <QuestionBankView
          questions={questions}
          onUpdateQuestion={(updated) =>
            setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)))
          }
          onAddQuestion={(newQ) => setQuestions((prev) => [newQ, ...prev])}
        />
      )}

      {activeTab === 'labs' && (
        <AssignmentsLabsView
          labs={labs}
          submissions={submissions}
          onAddLab={(lab) => setLabs((prev) => [lab, ...prev])}
          onUpdateSubmission={(sub) =>
            setSubmissions((prev) => prev.map((s) => (s.id === sub.id ? sub : s)))
          }
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'analytics' && <AnalyticsView role={role} />}

      {activeTab === 'settings' && (
        <SettingsView
          settings={settings}
          onUpdateSettings={setSettings}
          onExportAllData={handleExportAllData}
        />
      )}
    </AppShell>
  );
}
