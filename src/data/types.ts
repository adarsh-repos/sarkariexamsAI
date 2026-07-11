// Shared domain types used across feature modules.

export interface UserProfile {
  name: string;
  targetExam: string; // e.g. "BPSC"
  targetPost: string; // e.g. "DSP"
  dailyCommitmentHours: number; // e.g. 3
  targetYear: number; // e.g. 2027
}

export interface Mission {
  id: string;
  title: string;
  subject: string;
  estimatedMinutes: number;
  progressPercent: number;
}

export interface DashboardMetrics {
  todayProgressPercent: number;
  revisionDueCount: number;
  mockPendingCount: number;
  overallMastery: number; // 0-100, aggregate mastery
  streakDays: number;
  questionsSolvedToday: number;
  questionsTargetToday: number;
  accuracyPercent: number;
  rank: number;
  rankTotal: number;
}

export type SubjectTone = "primary" | "success" | "warning" | "secondary" | "error";

export interface SubjectProgress {
  id: string;
  name: string;
  masteryPercent: number;
  accuracyPercent: number;
  questionsAttempted: number;
  tone: SubjectTone;
}

export interface ActivityPoint {
  label: string; // "Mon"
  questions: number;
}

export type ActivityKind = "learn" | "practice" | "mock" | "mentor";

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: ActivityKind;
}

export interface UpcomingMock {
  title: string;
  date: string;
  questions: number;
  durationMinutes: number;
}

export type PrepPhase = "foundation" | "advanced" | "practice" | "revision" | "selection";

export type ErrorPattern = "fact" | "conceptual" | "application" | "linkage";

export interface PatternGap {
  type: ErrorPattern;
  label: string;
  percent: number;
  description: string;
}

export interface RootCauseGap {
  mockLabel: string;
  subject: string;
  chapterScorePercent: number;
  chapter: string;
  topic: string;
  subtopic: string;
  patterns: PatternGap[];
  ncertFix: {
    classLabel: string;
    chapter: string;
    pages: string;
    patternType: ErrorPattern;
    focus: string;
  };
  improvementActions: string[];
}

export interface JourneyEvent {
  id: string;
  title: string;
  /** Plain-language line so students know exactly what to do */
  subtitle?: string;
  phase: PrepPhase;
  estimatedMinutes: number;
  patternTag?: ErrorPattern;
  completed: boolean;
  actionPath: string;
}

export interface JourneyProgress {
  currentPhase: PrepPhase;
  phaseIndex: number;
  phaseLabel: string;
  eventsCompletedToday: number;
  eventsTotalToday: number;
}

export interface MockSummary {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  weakSubject: string;
  weakChapter: string;
  date: string;
}

export interface RevisionItem {
  id: string;
  title: string;
  patternType: ErrorPattern;
  reason: string;
  questionCount: number;
  completed: boolean;
  actionPath: string;
}

export interface AiRecommendation {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  actionPath: string;
  source: string;
}

export interface TodayCurrentAffair {
  articleTitle: string;
  topic: string;
  readMinutes: number;
  articlePath: string;
  takeaways: string[];
  quizLabel: string;
  quizQuestions: number;
  quizMinutes: number;
  quizPath: string;
}

export interface DashboardData {
  mission: Mission;
  metrics: DashboardMetrics;
  subjects: SubjectProgress[];
  weeklyActivity: ActivityPoint[];
  recentActivity: ActivityItem[];
  upcomingMock: UpcomingMock;
  journey: JourneyProgress;
  todayEvents: JourneyEvent[];
  rootCause: RootCauseGap;
  recentMocks: MockSummary[];
  revisionQueue: RevisionItem[];
  aiRecommendations: AiRecommendation[];
  todayCurrentAffair: TodayCurrentAffair;
}

export interface Concept {
  id: string;
  breadcrumb: string; // "Polity / Fundamental Rights"
  title: string;
  paragraphs: string[];
  index: number; // 1-based
  total: number;
}

export type ConfidenceLevel = "guess" | "partial" | "confident" | "highly";

export interface QuestionOption {
  id: string; // "A" | "B" | "C" | "D"
  text: string;
}

export interface PracticeQuestion {
  id: string;
  index: number; // 1-based
  total: number;
  subject: string; // "Polity & Governance"
  marks: number; // marks for a correct answer
  negativeMarks: number; // deducted on a wrong answer
  prompt: string;
  statements?: string[]; // optional numbered statements (assertion-style MCQs)
  options: QuestionOption[];
  correctOptionId: string;
  explanation: string;
  source: string;
}

export interface PracticeSession {
  title: string;
  durationSeconds: number;
  questions: PracticeQuestion[];
}

export interface PracticeResult {
  correct: number;
  wrong: number;
  unattempted: number;
  score: number;
  maxScore: number;
  accuracyPercent: number;
  timeTakenSeconds: number;
}

export interface AnalysisResult {
  masteryPercent: number;
  topicLabel: string;
  strongAreas: string[];
  needsWork: string[];
  recommendation: {
    focusTopic: string;
    targetMasteryPercent: number;
    curatedQuestionCount: number;
    estimatedMinutes: number;
  };
}

export type NavigatorAuthor = "navigator" | "user";

export interface NavigatorQuickAction {
  id: string;
  label: string;
  variant: "primary" | "outlined";
}

export interface NavigatorMessage {
  id: string;
  author: NavigatorAuthor;
  text: string;
  prompt?: string; // contextual action card prompt
  actions?: NavigatorQuickAction[];
}

export interface OnboardingOptions {
  exams: string[];
  posts: string[];
  commitments: string[];
}
