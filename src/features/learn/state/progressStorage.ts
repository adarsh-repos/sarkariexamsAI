import type { CourseDetailResponse, CourseChapter, CourseTopic } from "@/data/api/coursesTypes";

const STORAGE_KEY = "sarkariexams-reading-progress";

export interface BookProgress {
  completedTopicIds: string[];
  lastCompletedAt?: string;
}

export type ProgressStore = Record<string, BookProgress>;

function readStore(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: ProgressStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function loadAllProgress(): ProgressStore {
  return readStore();
}

export function getBookProgress(bookId: string): BookProgress {
  return readStore()[bookId] ?? { completedTopicIds: [] };
}

export function markTopicComplete(bookId: string, topicId: string): BookProgress {
  const store = readStore();
  const book = store[bookId] ?? { completedTopicIds: [] };
  if (!book.completedTopicIds.includes(topicId)) {
    book.completedTopicIds = [...book.completedTopicIds, topicId];
  }
  book.lastCompletedAt = new Date().toISOString();
  store[bookId] = book;
  writeStore(store);
  return book;
}

/** Leaf reading units: subtopics when present, else the section topic. */
export function getReadingUnits(topics: CourseTopic[]): CourseTopic[] {
  const units: CourseTopic[] = [];
  for (const topic of topics) {
    if (topic.subtopics?.length) {
      units.push(...topic.subtopics);
    } else {
      units.push(topic);
    }
  }
  return units;
}

export function applyProgressToCourse(
  course: CourseDetailResponse,
  completedTopicIds: string[],
): CourseDetailResponse {
  const completed = new Set(completedTopicIds);
  let sectionsRead = 0;
  let sectionsTotal = 0;
  let unitsRead = 0;
  let unitsTotal = 0;

  const chapters = course.chapters.map((chapter: CourseChapter) => {
    let chapterUnitsDone = 0;
    const unitsInChapter = getReadingUnits(chapter.topics);
    unitsTotal += unitsInChapter.length;

    const topics = chapter.topics.map((topic: CourseTopic) => {
      sectionsTotal += 1;
      const subtopics = (topic.subtopics ?? []).map((sub) => {
        const subDone = completed.has(sub.topic_id);
        if (subDone) {
          chapterUnitsDone += 1;
          unitsRead += 1;
        }
        return { ...sub, completed: subDone };
      });

      let sectionDone: boolean;
      if (subtopics.length > 0) {
        sectionDone = subtopics.every((s) => s.completed);
      } else {
        sectionDone = completed.has(topic.topic_id);
        if (sectionDone) {
          chapterUnitsDone += 1;
          unitsRead += 1;
        }
      }

      if (sectionDone) sectionsRead += 1;

      return {
        ...topic,
        subtopics,
        completed: sectionDone,
      };
    });

    const progressPercent = unitsInChapter.length
      ? Math.round((chapterUnitsDone / unitsInChapter.length) * 100)
      : 0;

    const sectionsDone = topics.filter((t) => t.completed).length;

    return {
      ...chapter,
      topics,
      topics_completed: sectionsDone,
      topics_total: topics.length,
      reading_units_completed: chapterUnitsDone,
      reading_units_total: unitsInChapter.length,
      progress_percent: progressPercent,
    };
  });

  return {
    ...course,
    chapters,
    progress: {
      topics_read: sectionsRead,
      topics_total: sectionsTotal,
      reading_units_read: unitsRead,
      reading_units_total: unitsTotal,
    },
  };
}

export function firstIncompleteReadingUnit(chapter: CourseChapter): CourseTopic | null {
  for (const unit of getReadingUnits(chapter.topics)) {
    if (!unit.completed) return unit;
  }
  return null;
}

export function firstIncompleteTopic(course: CourseDetailResponse) {
  for (const chapter of course.chapters) {
    const topic = firstIncompleteReadingUnit(chapter);
    if (topic) return { chapter, topic };
  }
  return null;
}
