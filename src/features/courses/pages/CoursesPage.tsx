import { useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionCard } from "@/components/ui/SectionCard";
import { loadCoursesList } from "../state/coursesSlice";

function learnUrl(bookId: string, chapterId?: string, topicId?: string) {
  const params = new URLSearchParams({ book: bookId });
  if (chapterId) params.set("chapter", chapterId);
  if (topicId) params.set("topic", topicId);
  return `/learn?${params.toString()}`;
}

export function CoursesPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list, status, error } = useAppSelector((s) => s.courses);

  useEffect(() => {
    if (status === "idle") dispatch(loadCoursesList());
  }, [dispatch, status]);

  if (status === "loading" || status === "idle") {
    return (
      <PageContainer maxWidth={1100} compact>
        <Skeleton variant="rounded" height={72} sx={{ mb: 1.75, borderRadius: 2 }} />
        <Skeleton variant="rounded" height={200} sx={{ mb: 1.75, borderRadius: 2 }} />
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 2 }} />
      </PageContainer>
    );
  }

  if (status === "error" || !list) {
    return (
      <PageContainer maxWidth={1100} compact>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error ?? "Could not load courses. Make sure the Knowledge Compiler API is running on port 8000."}
        </Alert>
        <Button variant="contained" onClick={() => dispatch(loadCoursesList())}>
          Retry
        </Button>
      </PageContainer>
    );
  }

  const { stats, how_it_works, reading_tips, subjects } = list;
  const cont = stats.continue;

  return (
    <PageContainer maxWidth={1100} compact>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)" },
          gap: 1,
          mb: 1.75,
        }}
      >
        <StatTile label="Subjects" value={`${stats.subjects_count}`} />
        <StatTile label="Chapters read" value={`${stats.chapters_read}/${stats.chapters_total}`} />
        <StatTile
          label="Continue"
          value={cont?.label ?? "—"}
          highlight={Boolean(cont)}
        />
      </Box>

      <SectionCard pad="sm" sx={{ mb: 1.75, borderColor: "primary.main", bgcolor: (t) => `${t.palette.primary.main}06` }}>
        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, letterSpacing: "0.06em", display: "block", mb: 0.75 }}>
          HOW IT WORKS
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1 }}>
          {how_it_works.map((step) => (
            <Step key={step.step} n={step.step} title={step.title} detail={step.description} />
          ))}
        </Box>
      </SectionCard>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.2fr 0.8fr" }, gap: 1.5, alignItems: "start" }}>
        <SectionCard pad="sm">
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 1.25 }}>
            Choose a subject
          </Typography>
          {subjects.length === 0 ? (
            <Typography variant="caption" color="text.secondary">
              No NCERT books loaded yet. Run the ingestion pipeline and load canonical data into PostgreSQL.
            </Typography>
          ) : (
            <Stack spacing={1} divider={<Box sx={{ borderBottom: (t) => `1px solid ${t.palette.divider}` }} />}>
              {subjects.map((subject) => {
                const pct = subject.chapters_total
                  ? Math.round((subject.chapters_completed / subject.chapters_total) * 100)
                  : 0;
                return (
                  <Stack
                    key={subject.book_id}
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.25}
                    alignItems={{ sm: "center" }}
                    justifyContent="space-between"
                    sx={{ py: 1.1 }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.25 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {subject.subject}
                        </Typography>
                        <Chip
                          label={`${subject.chapters_completed}/${subject.chapters_total} ch`}
                          size="small"
                          variant="outlined"
                          sx={{ height: 20, fontSize: "0.62rem", fontWeight: 600 }}
                        />
                        {subject.validation_passed && (
                          <Chip label="Verified" size="small" color="success" sx={{ height: 20, fontSize: "0.62rem" }} />
                        )}
                      </Stack>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.68rem" }}>
                        {subject.title} · Class {subject.class_level} · {subject.topics_total} topics
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        color={subject.tone ?? "primary"}
                        sx={{ mt: 0.75, height: 4, borderRadius: 999 }}
                      />
                    </Box>
                    <Button
                      size="small"
                      variant="contained"
                      endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />}
                      onClick={() => navigate(learnUrl(subject.book_id))}
                      sx={{ flexShrink: 0, fontSize: "0.74rem" }}
                    >
                      View chapters
                    </Button>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </SectionCard>

        <Stack spacing={1.5}>
          {cont && cont.topic_id && (
            <SectionCard pad="sm" glow>
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, letterSpacing: "0.06em", display: "block", mb: 0.75 }}>
                CONTINUE READING
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3, mb: 0.35 }}>
                {cont.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1, fontSize: "0.72rem" }}>
                {cont.label}
                {cont.page_label ? ` · ${cont.page_label}` : ""}
                {cont.estimated_minutes ? ` · ~${cont.estimated_minutes} min` : ""}
              </Typography>
              <Button
                fullWidth
                size="small"
                variant="contained"
                startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 16 }} />}
                onClick={() =>
                  navigate(learnUrl(cont.book_id, cont.chapter_id, cont.topic_id ?? undefined))
                }
                sx={{ fontSize: "0.76rem" }}
              >
                Resume reading
              </Button>
            </SectionCard>
          )}

          <SectionCard pad="sm">
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
              Reading tips
            </Typography>
            <Stack spacing={0.75}>
              {reading_tips.map((text) => (
                <Tip key={text} text={text} />
              ))}
            </Stack>
          </SectionCard>
        </Stack>
      </Box>
    </PageContainer>
  );
}

function StatTile({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Box
      sx={{
        px: 1.25,
        py: 1,
        borderRadius: 2,
        bgcolor: highlight ? (t) => `${t.palette.primary.main}08` : "background.paper",
        border: (t) => `1px solid ${highlight ? t.palette.primary.main : t.palette.divider}`,
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem", display: "block", mb: 0.35 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 800, color: highlight ? "primary.main" : "text.primary" }}>
        {value}
      </Typography>
    </Box>
  );
}

function Step({ n, title, detail }: { n: number; title: string; detail: string }) {
  return (
    <Stack direction="row" spacing={1} alignItems="flex-start">
      <Box
        sx={{
          width: 22,
          height: 22,
          borderRadius: "50%",
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          bgcolor: "primary.main",
          color: "#fff",
          fontSize: "0.68rem",
          fontWeight: 800,
        }}
      >
        {n}
      </Box>
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700, display: "block", lineHeight: 1.3 }}>
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem", lineHeight: 1.4 }}>
          {detail}
        </Typography>
      </Box>
    </Stack>
  );
}

function Tip({ text }: { text: string }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="flex-start">
      <CheckCircleRoundedIcon sx={{ fontSize: 14, color: "success.main", mt: 0.15, flexShrink: 0 }} />
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.72rem", lineHeight: 1.4 }}>
        {text}
      </Typography>
    </Stack>
  );
}
