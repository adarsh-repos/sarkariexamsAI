import { apiGet } from "./client";
import type {
  CourseDetailResponse,
  CoursesListResponse,
  ExamIntelligence,
  NextTopicResponse,
  ReadingStepsResponse,
  SubjectTone,
  TopicIntroResponse,
  TopicWorkspaceResponse,
} from "./coursesTypes";
import {
  mockCourseDetail,
  mockCoursesList,
  mockNextTopic,
  mockReadingSteps,
  mockTopicIntro,
  mockTopicWorkspace,
} from "./mockCourses";

/**
 * TEMPORARY: the real /api/courses endpoints (backed by Supabase) are on hold.
 * While this flag is true, all course/reading data is served from static mock
 * content in `mockCourses.ts` so the UI renders instantly.
 *
 * To re-enable the backend, set `VITE_USE_MOCK_COURSES=false` in `.env`
 * (or flip the default below). The `apiGet` calls are kept intact.
 */
const USE_MOCK_COURSES =
  (import.meta.env.VITE_USE_MOCK_COURSES ?? "true") !== "false";

const SUBJECT_TONES: Record<string, SubjectTone> = {
  History: "warning",
  Polity: "primary",
  Geography: "secondary",
  Economy: "success",
  Science: "error",
};

function withTone<T extends { subject: string }>(item: T): T & { tone: SubjectTone } {
  return { ...item, tone: SUBJECT_TONES[item.subject] ?? "primary" };
}

export async function fetchCoursesList(): Promise<CoursesListResponse> {
  const data = USE_MOCK_COURSES
    ? mockCoursesList()
    : await apiGet<CoursesListResponse>("/api/courses");
  return {
    ...data,
    subjects: data.subjects.map(withTone),
  };
}

export async function fetchCourse(bookId: string): Promise<CourseDetailResponse> {
  if (USE_MOCK_COURSES) return mockCourseDetail(bookId);
  return apiGet<CourseDetailResponse>(`/api/courses/${encodeURIComponent(bookId)}`);
}

export async function fetchTopicIntro(
  bookId: string,
  chapterId: string,
  topicId: string,
): Promise<TopicIntroResponse> {
  if (USE_MOCK_COURSES) return mockTopicIntro(bookId, chapterId, topicId);
  return apiGet<TopicIntroResponse>(
    `/api/courses/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/topics/${encodeURIComponent(topicId)}/intro`,
  );
}

export async function fetchReadingSteps(
  bookId: string,
  chapterId: string,
  topicId: string,
): Promise<ReadingStepsResponse> {
  if (USE_MOCK_COURSES) return mockReadingSteps(bookId, chapterId, topicId);
  return apiGet<ReadingStepsResponse>(
    `/api/courses/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/topics/${encodeURIComponent(topicId)}/steps`,
  );
}

export async function fetchNextTopic(
  bookId: string,
  chapterId: string,
  topicId: string,
): Promise<NextTopicResponse> {
  if (USE_MOCK_COURSES) return mockNextTopic(bookId, chapterId, topicId);
  return apiGet<NextTopicResponse>(
    `/api/courses/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/topics/${encodeURIComponent(topicId)}/next`,
  );
}

/**
 * Topic Learning Workspace — the single-screen "exam intelligence" payload.
 *
 * In mock mode this returns authored intelligence. Against the real API (no
 * dedicated endpoint yet) it composes the workspace from the existing
 * intro/steps/next endpoints and derives a lightweight intelligence block from
 * section takeaways, so the screen keeps working when the backend is enabled.
 */
export async function fetchTopicWorkspace(
  bookId: string,
  chapterId: string,
  topicId: string,
): Promise<TopicWorkspaceResponse> {
  if (USE_MOCK_COURSES) return mockTopicWorkspace(bookId, chapterId, topicId);

  const [intro, steps, next] = await Promise.all([
    fetchTopicIntro(bookId, chapterId, topicId),
    fetchReadingSteps(bookId, chapterId, topicId),
    fetchNextTopic(bookId, chapterId, topicId),
  ]);

  const takeaways = steps.steps
    .map((s) => s.takeaway)
    .filter((t): t is string => Boolean(t));

  const intelligence: ExamIntelligence = {
    key_points: takeaways.slice(0, 5),
    why_it_matters: `'${intro.title}' is part of ${next.current.chapter_title}, a recurring area in BPSC General Studies. Expect fact-based prelims MCQs and use it to support mains answers.`,
    exam_focus: takeaways.slice(0, 3).map((t) => t.replace(/\.$/, "")),
    pyqs: [
      {
        question: `Which of the following statements about ${intro.title} is correct?`,
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
        tip: "Focus on the key takeaways of each section.",
      },
      {
        question: `Explain the significance of ${intro.title}.`,
        exam: "BPSC Mains (GS-I)",
        type: "Analytical",
      },
    ],
    remember: takeaways.slice(0, 3).map((t) => ({ label: t })),
    avoid: ["Read the takeaway boxes carefully — traps usually mix up dates and names."],
  };

  return {
    book_id: bookId,
    chapter_id: chapterId,
    topic_id: topicId,
    subject: next.subject,
    breadcrumb: intro.breadcrumb,
    title: intro.title,
    topic_number: intro.topic_number,
    chapter_label: intro.module.chapter_label,
    page_label: intro.module.page_label,
    estimated_minutes: intro.module.estimated_minutes,
    cover_image_url: intro.cover_image_url ?? null,
    summary: intro.summary,
    cover_tags: intro.cover_tags,
    sections: steps.steps,
    intelligence,
    has_next: next.has_next,
    next: next.next,
    progress: {
      topics_completed: next.progress.topics_completed,
      topics_total: next.progress.topics_total,
      percent_complete: next.progress.percent_complete,
    },
  };
}
