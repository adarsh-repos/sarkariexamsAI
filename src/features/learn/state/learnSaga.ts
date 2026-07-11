import { call, put, takeLatest } from "redux-saga/effects";
import {
  fetchCourse,
  fetchNextTopic,
  fetchTopicWorkspace,
} from "@/data/api/coursesApi";
import type {
  CourseDetailResponse,
  NextTopicResponse,
  TopicWorkspaceResponse,
} from "@/data/api/coursesTypes";
import { ApiError } from "@/data/api/client";
import {
  loadCourse,
  loadCourseSuccess,
  loadCourseError,
  loadTopicWorkspace,
  loadTopicWorkspaceSuccess,
  loadTopicWorkspaceError,
  completeAndAdvance,
  completeAndAdvanceSuccess,
  completeAndAdvanceError,
} from "./learnSlice";

function apiMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Request failed";
}

function* handleLoadCourse(action: ReturnType<typeof loadCourse>) {
  try {
    const course: CourseDetailResponse = yield call(fetchCourse, action.payload);
    yield put(loadCourseSuccess(course));
  } catch (err) {
    yield put(loadCourseError(apiMessage(err)));
  }
}

function* handleLoadTopicWorkspace(action: ReturnType<typeof loadTopicWorkspace>) {
  const { bookId, chapterId, topicId } = action.payload;
  try {
    const workspace: TopicWorkspaceResponse = yield call(
      fetchTopicWorkspace,
      bookId,
      chapterId,
      topicId,
    );
    yield put(loadTopicWorkspaceSuccess(workspace));
  } catch (err) {
    yield put(loadTopicWorkspaceError(apiMessage(err)));
  }
}

function* handleCompleteAndAdvance(action: ReturnType<typeof completeAndAdvance>) {
  const { bookId, chapterId, topicId } = action.payload;
  try {
    const result: NextTopicResponse = yield call(fetchNextTopic, bookId, chapterId, topicId);
    yield put(completeAndAdvanceSuccess(result));

    if (result.has_next && result.next) {
      yield put(
        loadTopicWorkspace({
          bookId,
          chapterId: result.next.chapter_id,
          topicId: result.next.topic_id,
        }),
      );
    }
  } catch (err) {
    yield put(completeAndAdvanceError(apiMessage(err)));
  }
}

export function* learnSaga() {
  yield takeLatest(loadCourse.type, handleLoadCourse);
  yield takeLatest(loadTopicWorkspace.type, handleLoadTopicWorkspace);
  yield takeLatest(completeAndAdvance.type, handleCompleteAndAdvance);
}
