import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionCard } from "@/components/ui/SectionCard";
import { loadCoursesList } from "@/features/courses/state/coursesSlice";
import type { CourseChapter, CourseTopic } from "@/data/api/coursesTypes";
import { firstIncompleteReadingUnit, getReadingUnits } from "../state/progressStorage";
import {
  clearAdvance,
  clearReading,
  completeAndAdvance,
  loadCourse,
  loadTopicWorkspace,
  refreshCourseProgress,
} from "../state/learnSlice";
import { TopicWorkspace } from "../components/TopicWorkspace";

export function LearnPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const bookId = searchParams.get("book");
  const chapterParam = searchParams.get("chapter");
  const topicParam = searchParams.get("topic");

  const { list, status: coursesStatus } = useAppSelector((s) => s.courses);
  const {
    course,
    courseStatus,
    courseError,
    reading,
    workspace,
    workspaceStatus,
    workspaceError,
    advanceStatus,
    advanceError,
    lastAdvance,
    bookComplete,
    progressByBook,
  } = useAppSelector((s) => s.learn);

  // Load subject list for the picker
  useEffect(() => {
    if (coursesStatus === "idle") dispatch(loadCoursesList());
  }, [dispatch, coursesStatus]);

  const activeBookId = useMemo(() => {
    if (bookId) return bookId;
    if (list?.subjects.length) return list.subjects[0].book_id;
    return null;
  }, [bookId, list]);

  // Load chapter list when book changes
  useEffect(() => {
    if (!activeBookId) return;
    if (course?.book_id === activeBookId && courseStatus === "ready") return;
    dispatch(loadCourse(activeBookId));
  }, [activeBookId, course?.book_id, courseStatus, dispatch]);

  const isReading = Boolean(activeBookId && chapterParam && topicParam);

  // Auto-open topic workspace from URL
  useEffect(() => {
    if (!activeBookId || !chapterParam || !topicParam) return;
    const sameSelection =
      reading?.bookId === activeBookId &&
      reading.chapterId === chapterParam &&
      reading.topicId === topicParam;
    if (sameSelection && (workspaceStatus === "ready" || workspaceStatus === "loading")) {
      return;
    }
    dispatch(
      loadTopicWorkspace({
        bookId: activeBookId,
        chapterId: chapterParam,
        topicId: topicParam,
      }),
    );
  }, [activeBookId, chapterParam, topicParam, dispatch, reading, workspaceStatus]);

  // After "Mark read & continue" — move to the next topic or finish the book
  useEffect(() => {
    if (advanceStatus !== "ready" || !lastAdvance) return;

    if (!lastAdvance.has_next) {
      if (activeBookId) dispatch(refreshCourseProgress(activeBookId));
      return; // keep bookComplete state until user leaves
    }

    const next = lastAdvance.next;
    if (
      next &&
      workspaceStatus === "ready" &&
      reading?.bookId === lastAdvance.book_id &&
      reading.chapterId === next.chapter_id &&
      reading.topicId === next.topic_id
    ) {
      setSearchParams({ book: reading.bookId, chapter: reading.chapterId, topic: reading.topicId });
      dispatch(clearAdvance());
    }
  }, [advanceStatus, lastAdvance, reading, workspaceStatus, activeBookId, dispatch, setSearchParams]);

  const selectedSubject = useMemo(
    () => list?.subjects.find((s) => s.book_id === activeBookId) ?? list?.subjects[0],
    [list, activeBookId],
  );

  const handleBookChange = (event: SelectChangeEvent) => {
    const nextBook = event.target.value;
    setSearchParams({ book: nextBook });
    dispatch(clearReading());
  };

  const openReading = (chapter: CourseChapter, topic: CourseTopic) => {
    if (!activeBookId) return;
    setSearchParams({ book: activeBookId, chapter: chapter.chapter_id, topic: topic.topic_id });
  };

  const closeReading = () => {
    if (activeBookId) dispatch(refreshCourseProgress(activeBookId));
    dispatch(clearReading());
    if (activeBookId) setSearchParams({ book: activeBookId });
  };

  const handleComplete = () => {
    if (!reading) return;
    dispatch(
      completeAndAdvance({
        bookId: reading.bookId,
        chapterId: reading.chapterId,
        topicId: reading.topicId,
      }),
    );
  };

  const alreadyCompleted = useMemo(() => {
    if (!reading) return false;
    return Boolean(
      progressByBook[reading.bookId]?.completedTopicIds.includes(reading.topicId),
    );
  }, [progressByBook, reading]);

  /* ---- Reading (workspace) view ---- */
  if (isReading) {
    if (workspaceStatus === "ready" && workspace) {
      return (
        <PageContainer maxWidth={1200} compact>
          <TopicWorkspace
            workspace={workspace}
            subjectLabel={selectedSubject?.subject ?? course?.subject ?? "NCERT"}
            alreadyCompleted={alreadyCompleted}
            completing={advanceStatus === "loading"}
            completeError={advanceError}
            bookComplete={bookComplete}
            onBack={closeReading}
            onBackToCourses={() => navigate("/courses")}
            onPractice={() => navigate("/practice")}
            onComplete={handleComplete}
          />
        </PageContainer>
      );
    }

    if (workspaceStatus === "error") {
      return (
        <PageContainer maxWidth={1200} compact>
          <Alert severity="error" sx={{ mb: 1 }}>
            {workspaceError ?? "Failed to load this topic."}
          </Alert>
          <Button onClick={closeReading}>Back to chapters</Button>
        </PageContainer>
      );
    }

    return (
      <PageContainer maxWidth={1200} compact>
        <Skeleton width="50%" height={26} />
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.6fr 1fr" }, gap: 1.5, mt: 1.5 }}>
          <Skeleton variant="rounded" height={420} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" height={420} sx={{ borderRadius: 2 }} />
        </Box>
      </PageContainer>
    );
  }

  /* ---- Chapter list view ---- */
  if ((coursesStatus === "loading" || courseStatus === "loading") && !course) {
    return (
      <PageContainer maxWidth={1100} compact>
        <Skeleton width="40%" height={28} />
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: 2, mt: 1.5 }} />
      </PageContainer>
    );
  }

  if (courseStatus === "error") {
    return (
      <PageContainer maxWidth={1100} compact>
        <Alert severity="error" sx={{ mb: 2 }}>
          {courseError ?? "Failed to load chapters."}
        </Alert>
        <Button variant="contained" onClick={() => activeBookId && dispatch(loadCourse(activeBookId))}>
          Retry
        </Button>
      </PageContainer>
    );
  }

  const chapters = course?.chapters ?? [];
  const topicsRead = course?.progress.topics_read ?? 0;
  const topicsTotal = course?.progress.topics_total ?? 0;

  return (
    <PageContainer maxWidth={1100} compact>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1.25}
        sx={{ mb: 1.5 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 0.35 }}>
            <Button
              size="small"
              variant="text"
              onClick={() => navigate("/courses")}
              sx={{ minWidth: 0, px: 0, fontSize: "0.72rem", fontWeight: 600 }}
            >
              Courses
            </Button>
            <Typography variant="caption" color="text.secondary">/</Typography>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: "0.72rem" }}>
              {selectedSubject?.subject ?? "NCERT"}
            </Typography>
          </Stack>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
            {course?.title ?? selectedSubject?.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Class {course?.class_level ?? selectedSubject?.class_level} · {topicsRead}/{topicsTotal} topics read
          </Typography>
        </Box>
        {list && list.subjects.length > 1 && (
          <Select
            value={activeBookId ?? ""}
            onChange={handleBookChange}
            size="small"
            sx={{
              width: { xs: "100%", sm: 280 },
              flexShrink: 0,
              bgcolor: "background.paper",
              borderRadius: 2,
              "& .MuiSelect-select": { py: 0.85, fontSize: "0.84rem" },
            }}
          >
            {list.subjects.map((s) => (
              <MenuItem key={s.book_id} value={s.book_id} sx={{ fontSize: "0.84rem" }}>
                {s.subject} · Class {s.class_level}
              </MenuItem>
            ))}
          </Select>
        )}
      </Stack>

      <SectionCard pad="sm">
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.35 }}>
          Chapters
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.25, fontSize: "0.72rem" }}>
          Read chapters in order. Each chapter has topics — tap &quot;Start reading&quot; to begin.
        </Typography>

        {chapters.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            No chapters found for this book. Load canonical data via the ingestion pipeline.
          </Typography>
        ) : (
          <Stack spacing={1.25}>
            {chapters.map((chapter, index) => (
              <ChapterCard
                key={chapter.chapter_id}
                chapter={chapter}
                index={index + 1}
                onRead={(topic) => openReading(chapter, topic)}
              />
            ))}
          </Stack>
        )}
      </SectionCard>
    </PageContainer>
  );
}

function ChapterCard({
  chapter,
  index,
  onRead,
}: {
  chapter: CourseChapter;
  index: number;
  onRead: (topic: CourseTopic) => void;
}) {
  const { topics_completed, topics_total, progress_percent, reading_units_completed, reading_units_total } =
    chapter;
  const isComplete = topics_completed === topics_total && topics_total > 0;
  const next = firstIncompleteReadingUnit(chapter);
  const unitsDone = reading_units_completed ?? 0;
  const unitsTotal = reading_units_total ?? getReadingUnits(chapter.topics).length;

  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 1.5,
        border: (t) => `1px solid ${isComplete ? t.palette.success.main : t.palette.divider}`,
        bgcolor: "background.paper",
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            bgcolor: isComplete ? "success.main" : "text.primary",
            color: "#fff",
            fontWeight: 800,
            fontSize: "0.78rem",
          }}
        >
          {isComplete ? <CheckCircleRoundedIcon sx={{ fontSize: 20 }} /> : String(index).padStart(2, "0")}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.2, flexWrap: "wrap", gap: 0.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {chapter.title}
            </Typography>
            {isComplete && (
              <Chip label="Complete" size="small" color="success" sx={{ height: 20, fontSize: "0.62rem", fontWeight: 600 }} />
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.68rem", mb: 0.75 }}>
            Ch. {chapter.number} · {chapter.page_label}
            {chapter.description ? ` · ${chapter.description}` : ""}
          </Typography>

          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
              {topics_completed}/{topics_total} topics · {unitsDone}/{unitsTotal} sections read
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: "0.68rem" }}>
              {progress_percent}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progress_percent}
            color={isComplete ? "success" : "primary"}
            sx={{ height: 4, borderRadius: 999, mb: 1 }}
          />

          <Stack spacing={0.75} sx={{ mb: next ? 1 : 0 }}>
            {chapter.topics.map((topic) => (
              <TopicGroup
                key={topic.topic_id}
                topic={topic}
                nextUnitId={next?.topic_id}
                onRead={onRead}
              />
            ))}
          </Stack>

          {next && (
            <Button
              size="small"
              variant="contained"
              startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={() => onRead(next)}
              sx={{ fontSize: "0.74rem" }}
            >
              {unitsDone > 0 ? "Continue reading" : "Start reading"}
            </Button>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

function TopicGroup({
  topic,
  nextUnitId,
  onRead,
}: {
  topic: CourseTopic;
  nextUnitId?: string;
  onRead: (unit: CourseTopic) => void;
}) {
  const hasSubs = (topic.subtopics?.length ?? 0) > 0;

  if (!hasSubs) {
    return (
      <TopicRow
        unit={topic}
        isNext={topic.topic_id === nextUnitId}
        onRead={() => onRead(topic)}
      />
    );
  }

  const subsDone = topic.subtopics!.filter((s) => s.completed).length;
  const subsTotal = topic.subtopics!.length;

  return (
    <Box>
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.35 }}>
        {topic.completed ? (
          <CheckCircleRoundedIcon sx={{ fontSize: 14, color: "success.main" }} />
        ) : (
          <Box
            sx={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              border: "2px solid",
              borderColor: topic.subtopics!.some((s) => s.topic_id === nextUnitId)
                ? "primary.main"
                : "divider",
            }}
          />
        )}
        <Typography variant="caption" sx={{ fontWeight: 700, fontSize: "0.72rem" }}>
          {topic.label ?? `Topic ${topic.number}`}: {topic.title}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>
          {subsDone}/{subsTotal} subtopics
        </Typography>
      </Stack>
      <Stack spacing={0.35} sx={{ pl: 2.25 }}>
        {topic.subtopics!.map((sub) => (
          <TopicRow
            key={sub.topic_id}
            unit={sub}
            isNext={sub.topic_id === nextUnitId}
            onRead={() => onRead(sub)}
            nested
          />
        ))}
      </Stack>
    </Box>
  );
}

function TopicRow({
  unit,
  isNext,
  onRead,
  nested,
}: {
  unit: CourseTopic;
  isNext: boolean;
  onRead: () => void;
  nested?: boolean;
}) {
  return (
    <Stack
      direction="row"
      spacing={0.75}
      alignItems="center"
      onClick={onRead}
      sx={{
        cursor: "pointer",
        borderRadius: 1,
        py: nested ? 0.15 : 0,
        "&:hover": { bgcolor: (t) => t.palette.action.hover },
      }}
    >
      {unit.completed ? (
        <CheckCircleRoundedIcon sx={{ fontSize: 14, color: "success.main" }} />
      ) : (
        <Box
          sx={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: "2px solid",
            borderColor: isNext ? "primary.main" : "divider",
          }}
        />
      )}
      <Typography
        variant="caption"
        sx={{
          fontSize: "0.72rem",
          fontWeight: isNext ? 700 : nested ? 500 : 600,
          color: "text.primary",
          textDecoration: unit.completed ? "line-through" : "none",
        }}
      >
        {unit.title}
        {unit.page_label && (
          <Box component="span" sx={{ color: "text.secondary", ml: 0.5 }}>
            · {unit.page_label}
          </Box>
        )}
      </Typography>
    </Stack>
  );
}
