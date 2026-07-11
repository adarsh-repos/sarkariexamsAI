import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  CourseDetailResponse,
  NextTopicResponse,
  TopicWorkspaceResponse,
} from "@/data/api/coursesTypes";
import {
  applyProgressToCourse,
  getBookProgress,
  loadAllProgress,
  markTopicComplete as persistTopicComplete,
  type BookProgress,
} from "./progressStorage";

export interface ReadingSelection {
  bookId: string;
  chapterId: string;
  topicId: string;
  chapterTitle: string;
  topicTitle: string;
}

interface LearnState {
  course: CourseDetailResponse | null;
  courseStatus: "idle" | "loading" | "ready" | "error";
  courseError: string | null;

  /** Current topic selection (drives URL sync + advance). */
  reading: ReadingSelection | null;
  /** Single-screen Topic Learning Workspace payload. */
  workspace: TopicWorkspaceResponse | null;
  workspaceStatus: "idle" | "loading" | "ready" | "error";
  workspaceError: string | null;

  /** Static client-side completions keyed by book_id */
  progressByBook: Record<string, BookProgress>;

  advanceStatus: "idle" | "loading" | "ready" | "error";
  advanceError: string | null;
  lastAdvance: NextTopicResponse | null;
  bookComplete: boolean;
}

const initialState: LearnState = {
  course: null,
  courseStatus: "idle",
  courseError: null,
  reading: null,
  workspace: null,
  workspaceStatus: "idle",
  workspaceError: null,
  progressByBook: loadAllProgress(),
  advanceStatus: "idle",
  advanceError: null,
  lastAdvance: null,
  bookComplete: false,
};

function withBookProgress(
  course: CourseDetailResponse,
  progressByBook: Record<string, BookProgress>,
): CourseDetailResponse {
  const completed = progressByBook[course.book_id]?.completedTopicIds ?? [];
  return applyProgressToCourse(course, completed);
}

const learnSlice = createSlice({
  name: "learn",
  initialState,
  reducers: {
    loadCourse(state, _action: PayloadAction<string>) {
      state.courseStatus = "loading";
      state.courseError = null;
    },
    loadCourseSuccess(state, action: PayloadAction<CourseDetailResponse>) {
      state.courseStatus = "ready";
      state.course = withBookProgress(action.payload, state.progressByBook);
    },
    loadCourseError(state, action: PayloadAction<string>) {
      state.courseStatus = "error";
      state.courseError = action.payload;
    },

    loadTopicWorkspace(
      state,
      _action: PayloadAction<{ bookId: string; chapterId: string; topicId: string }>,
    ) {
      state.workspaceStatus = "loading";
      state.workspaceError = null;
      state.workspace = null;
      if (state.advanceStatus !== "loading" && state.advanceStatus !== "ready") {
        state.advanceStatus = "idle";
        state.advanceError = null;
        state.lastAdvance = null;
        state.bookComplete = false;
      }
    },
    loadTopicWorkspaceSuccess(state, action: PayloadAction<TopicWorkspaceResponse>) {
      const ws = action.payload;
      state.workspaceStatus = "ready";
      state.workspace = ws;
      state.reading = {
        bookId: ws.book_id,
        chapterId: ws.chapter_id,
        topicId: ws.topic_id,
        chapterTitle: ws.chapter_label,
        topicTitle: ws.title,
      };
    },
    loadTopicWorkspaceError(state, action: PayloadAction<string>) {
      state.workspaceStatus = "error";
      state.workspaceError = action.payload;
    },

    completeAndAdvance(
      state,
      _action: PayloadAction<{ bookId: string; chapterId: string; topicId: string }>,
    ) {
      state.advanceStatus = "loading";
      state.advanceError = null;
      state.lastAdvance = null;
      state.bookComplete = false;
    },
    completeAndAdvanceSuccess(state, action: PayloadAction<NextTopicResponse>) {
      const result = action.payload;
      const bookProgress = persistTopicComplete(result.book_id, result.current.topic_id);
      state.progressByBook[result.book_id] = bookProgress;
      state.lastAdvance = result;
      state.advanceStatus = "ready";
      state.bookComplete = !result.has_next;

      if (state.course?.book_id === result.book_id) {
        state.course = withBookProgress(state.course, state.progressByBook);
      }
    },
    completeAndAdvanceError(state, action: PayloadAction<string>) {
      state.advanceStatus = "error";
      state.advanceError = action.payload;
    },
    clearAdvance(state) {
      state.advanceStatus = "idle";
      state.advanceError = null;
      state.lastAdvance = null;
      state.bookComplete = false;
    },

    clearReading(state) {
      state.reading = null;
      state.workspace = null;
      state.workspaceStatus = "idle";
      state.workspaceError = null;
      state.advanceStatus = "idle";
      state.advanceError = null;
      state.lastAdvance = null;
      state.bookComplete = false;
    },

    /** Re-apply stored progress when returning to chapter list */
    refreshCourseProgress(state, action: PayloadAction<string>) {
      if (!state.course || state.course.book_id !== action.payload) return;
      state.progressByBook[action.payload] =
        state.progressByBook[action.payload] ?? getBookProgress(action.payload);
      state.course = withBookProgress(state.course, state.progressByBook);
    },
  },
});

export const {
  loadCourse,
  loadCourseSuccess,
  loadCourseError,
  loadTopicWorkspace,
  loadTopicWorkspaceSuccess,
  loadTopicWorkspaceError,
  completeAndAdvance,
  completeAndAdvanceSuccess,
  completeAndAdvanceError,
  clearAdvance,
  clearReading,
  refreshCourseProgress,
} = learnSlice.actions;
export default learnSlice.reducer;
