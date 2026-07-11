import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CoursesListResponse } from "@/data/api/coursesTypes";

interface CoursesState {
  list: CoursesListResponse | null;
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
}

const initialState: CoursesState = {
  list: null,
  status: "idle",
  error: null,
};

const coursesSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    loadCoursesList(state) {
      state.status = "loading";
      state.error = null;
    },
    loadCoursesListSuccess(state, action: PayloadAction<CoursesListResponse>) {
      state.status = "ready";
      state.list = action.payload;
    },
    loadCoursesListError(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
  },
});

export const { loadCoursesList, loadCoursesListSuccess, loadCoursesListError } =
  coursesSlice.actions;
export default coursesSlice.reducer;
