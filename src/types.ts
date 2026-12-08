export type NavTab =
  | 'dashboard'
  | 'courses'
  | 'studio'
  | 'simulator'
  | 'questions'
  | 'labs'
  | 'analytics'
  | 'settings';

export type UserRole = 'Lecturer' | 'Student' | 'Coordinator';

export type BloomLevel =
  | 'Remember'
  | 'Understand'
  | 'Apply'
  | 'Analyse'
  | 'Evaluate'
  | 'Create';

export type StudentNavSection =
  | 'learning'
  | 'simulators'
  | 'quizzes'
  | 'labs'
  | 'progress';

export interface DraftItem {
  id: string;
  title: string;
  subtitle: string;
  status: 'pending' | 'published';
  topicId: string;
}

export interface StudioBlock {
  id: string;
  label: string;
  title: string;
  bloom: BloomLevel;
  html: string;
}

export interface StudioVersion {
  id: string;
  version: string;
  label: string;
  timestamp: string;
  blocks: StudioBlock[];
  isActive?: boolean;
}

export interface QuestionItem {
  id: string;
  topic: string;
  topicLabel: string;
  bloom: BloomLevel;
  clo: string;
  difficulty: number;
  type: string;
  prompt: string;
  reviewed: boolean;
  answerHint?: string;
}

export interface RubricCriterion {
  name: string;
  score: number;
  maxScore: number;
}

export interface LabAssignment {
  id: string;
  title: string;
  description: string;
  module: string;
  clo: string;
  bloom: string;
  dueDate: string;
  submittedCount: number;
  totalStudents: number;
  pendingReview: number;
  status: 'Active' | 'Pending Review' | 'Upcoming';
  simulatorBased?: boolean;
  progressColor: string;
}

export interface LabSubmission {
  id: string;
  labId: string;
  studentName: string;
  studentInitials: string;
  studentId: string;
  status: 'Pending Review' | 'Approved';
  simulatorPreset: string;
  capturedAt: string;
  screenshotUrl: string;
  rubric: RubricCriterion[];
  aiFeedback: string;
}

export interface StudentQuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface MqttScenarioPreset {
  id: string;
  name: string;
  qos: 0 | 1 | 2;
  retained: boolean;
  lwt: boolean;
  networkDrop: boolean;
  publisherName: string;
  topic: string;
  payload: string;
}

export interface AppSettings {
  fullName: string;
  staffId: string;
  timezone: string;
  institution: string;
  programme: string;
  languagePreference: string;
  defaultTargetLevel: 'Bachelor' | 'Diploma';
  malaysianContextDefault: boolean;
  mandatoryAccuracyChecklist: boolean;
  autoSaveDrafts: boolean;
  themeMode: 'light' | 'dark';
  glassIntensity: 1 | 2 | 3;
  highContrast: boolean;
}
