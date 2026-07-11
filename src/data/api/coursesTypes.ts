/** Types mirroring knowledge-compiler GET /api/courses responses. */

export type SubjectTone = "primary" | "success" | "warning" | "secondary" | "error";

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface ContinueReading {
  label: string;
  book_id: string;
  chapter_id: string;
  topic_id: string | null;
  title: string;
  page_label?: string;
  estimated_minutes?: number;
  resume_url?: string;
}

export interface CoursesStats {
  subjects_count: number;
  chapters_read: number;
  chapters_total: number;
  continue: ContinueReading | null;
}

export interface CourseSubject {
  book_id: string;
  subject: string;
  title: string;
  class_level: string;
  subtitle: string;
  chapters_completed: number;
  chapters_total: number;
  topics_total: number;
  loaded: boolean;
  validation_passed: boolean;
  /** UI helper — mapped client-side from subject name */
  tone?: SubjectTone;
}

export interface CoursesListResponse {
  stats: CoursesStats;
  how_it_works: HowItWorksStep[];
  reading_tips: string[];
  subjects: CourseSubject[];
}

export interface CourseTopic {
  topic_id: string;
  topic_type: "section" | "subsection";
  section_id: string;
  subsection_id: string | null;
  number: string;
  title: string;
  label?: string;
  page_start: number | null;
  page_end: number | null;
  page_label: string;
  completed: boolean;
  subtopics_count?: number;
  subtopics?: CourseTopic[];
}

export interface CourseChapter {
  chapter_id: string;
  number: number;
  roman: string;
  title: string;
  subtitle: string;
  description: string;
  printed_start: number | null;
  printed_end: number | null;
  page_label: string;
  topics_completed: number;
  topics_total: number;
  reading_units_completed?: number;
  reading_units_total?: number;
  progress_percent: number;
  topics: CourseTopic[];
}

export interface CourseDetailResponse {
  book_id: string;
  subject: string;
  title: string;
  class_level: string;
  breadcrumb: string[];
  progress: {
    topics_read: number;
    topics_total: number;
    reading_units_read?: number;
    reading_units_total?: number;
  };
  chapters: CourseChapter[];
}

export interface TopicIntroResponse {
  book_id: string;
  chapter_id: string;
  topic_id: string;
  breadcrumb: string[];
  module: {
    type: string;
    source: string;
    chapter_label: string;
    page_label: string;
    estimated_minutes: number;
  };
  step: { current: number; total: number };
  title: string;
  topic_number: string;
  summary: string;
  cover_tags: string[];
  cover_image_url?: string | null;
  instruction: string;
  steps_preview: ReadingStep[];
}

export interface ReadingParagraph {
  paragraph_id: string;
  text: string;
  page: number;
  order: number;
}

export interface ReadingFigure {
  figure_id: string;
  caption: string;
  image_url: string;
  credit?: string;
  page?: number | null;
}

export type HighlightKind = "date" | "term" | "person" | "fact";

/** An inline "smart highlight" — a key term/date to grasp, with a micro-note. */
export interface TextHighlight {
  /** Exact phrase to highlight in the reading text (case-insensitive). */
  term: string;
  /** Short note shown in the popover ("why this matters"). */
  note: string;
  kind: HighlightKind;
}

export interface ReadingStep {
  step_index: number;
  title: string;
  section_id: string | null;
  subsection_id: string | null;
  page_label: string;
  estimated_minutes: number;
  paragraphs: ReadingParagraph[];
  figures?: ReadingFigure[];
  highlights?: TextHighlight[];
  takeaway: string | null;
}

export interface ReadingStepsResponse {
  book_id: string;
  chapter_id: string;
  topic_id: string;
  chapter_title: string;
  topic_title: string;
  breadcrumb: string[];
  total_steps: number;
  steps: ReadingStep[];
}

export interface NextTopicRef {
  chapter_id: string;
  chapter_number: number;
  chapter_title: string;
  topic_id: string;
  title: string;
  page_label: string;
  resume_url: string;
}

/* ---- Exam intelligence (Topic Learning Workspace) ---- */

export interface PyqPattern {
  /** How the topic is usually asked. */
  question: string;
  /** e.g. "BPSC 2022", "68th BPSC Prelims". */
  exam?: string;
  /** e.g. "Prelims MCQ", "Mains", "Fact-based". */
  type?: string;
  /** Optional how-to-approach hint. */
  tip?: string;
}

export interface MemoryAnchor {
  /** The fact / date / term to lock in. */
  label: string;
  /** A mnemonic or way to remember it. */
  hook?: string;
}

export interface ExamIntelligence {
  /** What matters — high-yield points to grasp first. */
  key_points: string[];
  /** Why it matters — exam relevance in one short paragraph. */
  why_it_matters: string;
  /** High-yield angles the exam keeps circling back to. */
  exam_focus: string[];
  /** How BPSC tests it — representative question patterns. */
  pyqs: PyqPattern[];
  /** What to remember — memory anchors (dates, terms, sequences). */
  remember: MemoryAnchor[];
  /** What to avoid — common traps / confusions. */
  avoid: string[];
}

export interface TopicWorkspaceResponse {
  book_id: string;
  chapter_id: string;
  topic_id: string;
  subject: string;
  breadcrumb: string[];
  title: string;
  topic_number: string;
  chapter_label: string;
  page_label: string;
  estimated_minutes: number;
  cover_image_url?: string | null;
  summary: string;
  cover_tags: string[];
  sections: ReadingStep[];
  intelligence: ExamIntelligence;
  has_next: boolean;
  next: NextTopicRef | null;
  progress: {
    topics_completed: number;
    topics_total: number;
    percent_complete: number;
  };
}

export interface NextTopicResponse {
  book_id: string;
  subject: string;
  current: {
    chapter_id: string;
    chapter_number: number;
    chapter_title: string;
    topic_id: string;
    title: string;
    index: number;
  };
  has_next: boolean;
  next: NextTopicRef | null;
  progress: {
    topics_completed: number;
    topics_total: number;
    topics_remaining: number;
    percent_complete: number;
  };
}
