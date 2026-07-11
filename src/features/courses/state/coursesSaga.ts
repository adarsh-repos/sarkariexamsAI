import { call, put, takeLatest } from "redux-saga/effects";
import { fetchCoursesList } from "@/data/api/coursesApi";
import type { CoursesListResponse } from "@/data/api/coursesTypes";
import { ApiError } from "@/data/api/client";
import {
  loadCoursesList,
  loadCoursesListSuccess,
  loadCoursesListError,
} from "./coursesSlice";

function* handleLoadCoursesList() {
  try {
    const data: CoursesListResponse = yield call(fetchCoursesList);
    yield put(loadCoursesListSuccess(data));
  } catch (err) {
    const message =
      err instanceof ApiError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load courses";
    yield put(loadCoursesListError(message));
  }
}

export function* coursesSaga() {
  yield takeLatest(loadCoursesList.type, handleLoadCoursesList);
}
