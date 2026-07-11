import { useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Stack,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import TouchAppRoundedIcon from "@mui/icons-material/TouchAppRounded";
import { SectionCard } from "@/components/ui/SectionCard";
import { AnnotatedText } from "./AnnotatedText";
import type {
  ReadingFigure,
  ReadingStep,
  TopicWorkspaceResponse,
} from "@/data/api/coursesTypes";

export interface TopicWorkspaceProps {
  workspace: TopicWorkspaceResponse;
  subjectLabel: string;
  alreadyCompleted: boolean;
  completing: boolean;
  completeError: string | null;
  bookComplete: boolean;
  onBack: () => void;
  onBackToCourses: () => void;
  onPractice: () => void;
  onComplete: () => void;
}

type SectionKey = "read" | "matters" | "exam" | "remember" | "next";

export function TopicWorkspace({
  workspace,
  subjectLabel,
  alreadyCompleted,
  completing,
  completeError,
  bookComplete,
  onBack,
  onBackToCourses,
  onPractice,
  onComplete,
}: TopicWorkspaceProps) {
  const intel = workspace.intelligence;
  const refs = {
    read: useRef<HTMLDivElement>(null),
    matters: useRef<HTMLDivElement>(null),
    exam: useRef<HTMLDivElement>(null),
    remember: useRef<HTMLDivElement>(null),
    next: useRef<HTMLDivElement>(null),
  };

  const scrollTo = (key: SectionKey) => {
    refs[key].current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const navItems = useMemo(
    () =>
      [
        { key: "matters" as const, label: "What matters", icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} /> },
        { key: "read" as const, label: "Read", icon: <MenuBookRoundedIcon sx={{ fontSize: 15 }} /> },
        { key: "exam" as const, label: "How BPSC tests", icon: <QuizRoundedIcon sx={{ fontSize: 15 }} /> },
        { key: "remember" as const, label: "Remember", icon: <BoltRoundedIcon sx={{ fontSize: 15 }} /> },
        { key: "next" as const, label: "Up next", icon: <ArrowForwardRoundedIcon sx={{ fontSize: 15 }} /> },
      ],
    [],
  );

  const ctaLabel = bookComplete
    ? "Back to chapters"
    : workspace.has_next
      ? "Mark read & continue"
      : "Mark as read";

  const handleCta = () => {
    if (bookComplete) onBack();
    else onComplete();
  };

  return (
    <Stack spacing={1.5}>
      {/* Command bar */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 5,
          bgcolor: "background.default",
          borderBottom: (t) => `1px solid ${t.palette.divider}`,
          py: 1,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Button
            size="small"
            variant="text"
            startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={onBack}
            sx={{ fontSize: "0.74rem", px: 0, minWidth: 0, flexShrink: 0 }}
          >
            Chapters
          </Button>

          <Box sx={{ flex: 1, minWidth: 0, mx: 1 }}>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 0.25, overflow: "hidden" }}>
              {workspace.breadcrumb.map((crumb, i) => (
                <Box key={crumb} sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
                  {i > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ mx: 0.4 }}>
                      ›
                    </Typography>
                  )}
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{
                      fontSize: "0.66rem",
                      fontWeight: i === workspace.breadcrumb.length - 1 ? 700 : 400,
                      color: i === workspace.breadcrumb.length - 1 ? "text.primary" : "text.secondary",
                    }}
                  >
                    {crumb}
                  </Typography>
                </Box>
              ))}
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <LinearProgress
                variant="determinate"
                value={workspace.progress.percent_complete}
                sx={{ flex: 1, height: 4, borderRadius: 999, maxWidth: 220 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.64rem", fontWeight: 700 }}>
                {workspace.progress.percent_complete}% of book
              </Typography>
            </Stack>
          </Box>

          <Button
            size="small"
            variant="contained"
            color={bookComplete ? "inherit" : "primary"}
            onClick={handleCta}
            disabled={completing}
            endIcon={
              bookComplete ? undefined : <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
            }
            sx={{ fontSize: "0.72rem", flexShrink: 0, whiteSpace: "nowrap" }}
          >
            {completing ? "Saving…" : ctaLabel}
          </Button>
        </Stack>
      </Box>

      {/* Hero */}
      <SectionCard pad="sm">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: workspace.cover_image_url ? "220px 1fr" : "1fr" },
            gap: 1.5,
            alignItems: "stretch",
          }}
        >
          {workspace.cover_image_url && (
            <CoverImage url={workspace.cover_image_url} alt={workspace.title} />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75, flexWrap: "wrap", gap: 0.5 }}>
              <Chip
                icon={<MenuBookRoundedIcon sx={{ fontSize: "14px !important" }} />}
                label="NCERT Reading"
                size="small"
                color="primary"
                sx={{ height: 22, fontSize: "0.64rem", fontWeight: 700 }}
              />
              <Chip label={workspace.chapter_label} size="small" variant="outlined" sx={{ height: 22, fontSize: "0.62rem" }} />
              {workspace.page_label && (
                <Chip label={workspace.page_label} size="small" variant="outlined" sx={{ height: 22, fontSize: "0.62rem" }} />
              )}
              <Chip label={`~${workspace.estimated_minutes} min`} size="small" variant="outlined" sx={{ height: 22, fontSize: "0.62rem" }} />
              {alreadyCompleted && (
                <Chip
                  icon={<CheckCircleRoundedIcon sx={{ fontSize: "14px !important" }} />}
                  label="Read"
                  size="small"
                  color="success"
                  sx={{ height: 22, fontSize: "0.62rem", fontWeight: 700 }}
                />
              )}
            </Stack>

            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2, fontSize: "1.05rem", mb: 0.5 }}>
              {workspace.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.5, fontSize: "0.78rem" }}>
              {workspace.summary}
            </Typography>
          </Box>
        </Box>

        {/* Quick nav */}
        <Stack direction="row" spacing={0.75} sx={{ mt: 1.25, flexWrap: "wrap", gap: 0.5 }}>
          {navItems.map((item) => (
            <Chip
              key={item.key}
              icon={item.icon}
              label={item.label}
              size="small"
              onClick={() => scrollTo(item.key)}
              variant="outlined"
              sx={{
                height: 26,
                fontSize: "0.66rem",
                fontWeight: 600,
                cursor: "pointer",
                "& .MuiChip-icon": { ml: 0.5 },
                "&:hover": { bgcolor: "action.hover" },
              }}
            />
          ))}
        </Stack>
      </SectionCard>

      {/* What matters — high-yield brief, shown up-front */}
      <Box ref={refs.matters}>
        <IntelCard
          title="What matters"
          subtitle="Grasp these first — the high-yield core"
          icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 18 }} />}
          accent={(t) => t.palette.primary.main}
        >
          <Stack spacing={0.85}>
            {intel.key_points.map((point, i) => (
              <Stack key={i} direction="row" spacing={1} alignItems="flex-start">
                <Box
                  sx={{
                    mt: 0.15,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "primary.main",
                    color: "#fff",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                  }}
                >
                  {i + 1}
                </Box>
                <Typography variant="body2" sx={{ fontSize: "0.82rem", lineHeight: 1.5, fontWeight: 500 }}>
                  {point}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </IntelCard>
      </Box>

      {/* Body: reading + intelligence rail */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.6fr 1fr" },
          gap: 1.5,
          alignItems: "start",
        }}
      >
        {/* Reading column */}
        <Box ref={refs.read}>
          <SectionCard pad="sm">
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
              <MenuBookRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                Read the topic
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
                {workspace.sections.length} section{workspace.sections.length === 1 ? "" : "s"}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={0.5}
              alignItems="center"
              sx={{
                mb: 1.25,
                px: 0.9,
                py: 0.4,
                borderRadius: 1.5,
                bgcolor: (t) => (t.palette.mode === "dark" ? "rgba(249,115,22,0.12)" : "#fff7ed"),
                width: "fit-content",
              }}
            >
              <TouchAppRoundedIcon sx={{ fontSize: 14, color: "warning.main" }} />
              <Typography variant="caption" sx={{ fontSize: "0.64rem", color: "text.secondary" }}>
                Tap the <b>glowing terms</b> for instant exam notes — these are the bits worth memorising.
              </Typography>
            </Stack>
            <Stack spacing={2} divider={<Box sx={{ borderBottom: (t) => `1px dashed ${t.palette.divider}` }} />}>
              {workspace.sections.map((section, i) => (
                <ReadingSection key={section.step_index} section={section} index={i} />
              ))}
            </Stack>
          </SectionCard>
        </Box>

        {/* Intelligence rail */}
        <Stack spacing={1.5} sx={{ position: { lg: "sticky" }, top: { lg: 96 } }}>
          <Box ref={refs.exam}>
            <IntelCard
              title="How BPSC tests it"
              subtitle="Question patterns to expect"
              icon={<QuizRoundedIcon sx={{ fontSize: 18 }} />}
              accent={(t) => t.palette.secondary?.main ?? t.palette.primary.main}
            >
              <Stack spacing={1}>
                {intel.pyqs.map((pyq, i) => (
                  <Box
                    key={i}
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: (t) => `1px solid ${t.palette.divider}`,
                      bgcolor: (t) => t.palette.surface?.subtle ?? t.palette.background.default,
                    }}
                  >
                    <Stack direction="row" spacing={0.5} sx={{ mb: 0.5, flexWrap: "wrap", gap: 0.35 }}>
                      {pyq.exam && (
                        <Chip label={pyq.exam} size="small" color="primary" variant="outlined" sx={{ height: 18, fontSize: "0.58rem", fontWeight: 700 }} />
                      )}
                      {pyq.type && (
                        <Chip label={pyq.type} size="small" variant="outlined" sx={{ height: 18, fontSize: "0.58rem" }} />
                      )}
                    </Stack>
                    <Typography variant="body2" sx={{ fontSize: "0.76rem", lineHeight: 1.45, fontWeight: 600 }}>
                      {pyq.question}
                    </Typography>
                    {pyq.tip && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.4, fontSize: "0.66rem", lineHeight: 1.4 }}>
                        Approach: {pyq.tip}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            </IntelCard>
          </Box>

          <IntelCard
            title="Why it matters"
            subtitle="Exam relevance"
            icon={<TrendingUpRoundedIcon sx={{ fontSize: 18 }} />}
            accent={(t) => t.palette.info?.main ?? t.palette.primary.main}
          >
            <Typography variant="body2" sx={{ fontSize: "0.8rem", lineHeight: 1.55 }}>
              {intel.why_it_matters}
            </Typography>
            {intel.exam_focus.length > 0 && (
              <Stack direction="row" gap={0.5} sx={{ flexWrap: "wrap", mt: 1 }}>
                {intel.exam_focus.map((f) => (
                  <Chip key={f} label={f} size="small" variant="outlined" sx={{ height: 20, fontSize: "0.6rem" }} />
                ))}
              </Stack>
            )}
          </IntelCard>

          <Box ref={refs.remember}>
            <IntelCard
              title="Remember this"
              subtitle="Lock in dates, terms & hooks"
              icon={<BoltRoundedIcon sx={{ fontSize: 18 }} />}
              accent={(t) => t.palette.warning.main}
            >
              <Stack spacing={0.85}>
                {intel.remember.map((anchor, i) => (
                  <Box key={i}>
                    <Stack direction="row" spacing={0.75} alignItems="flex-start">
                      <FactCheckRoundedIcon sx={{ fontSize: 15, color: "warning.main", mt: 0.15, flexShrink: 0 }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontSize: "0.78rem", fontWeight: 700, lineHeight: 1.4 }}>
                          {anchor.label}
                        </Typography>
                        {anchor.hook && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.67rem", fontStyle: "italic" }}>
                            {anchor.hook}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </IntelCard>
          </Box>

          <IntelCard
            title="Avoid these traps"
            subtitle="Where students lose marks"
            icon={<WarningAmberRoundedIcon sx={{ fontSize: 18 }} />}
            accent={(t) => t.palette.error.main}
          >
            <Stack spacing={0.75}>
              {intel.avoid.map((item, i) => (
                <Stack key={i} direction="row" spacing={0.75} alignItems="flex-start">
                  <Box sx={{ mt: 0.55, width: 5, height: 5, borderRadius: "50%", bgcolor: "error.main", flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ fontSize: "0.76rem", lineHeight: 1.45 }}>
                    {item}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </IntelCard>

          {/* Up next / completion */}
          <Box ref={refs.next}>
            <UpNextCard
              workspace={workspace}
              subjectLabel={subjectLabel}
              bookComplete={bookComplete}
              completing={completing}
              completeError={completeError}
              onComplete={onComplete}
              onPractice={onPractice}
              onBackToCourses={onBackToCourses}
            />
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}

/* ------------------------------------------------------------------ */

function IntelCard({
  title,
  subtitle,
  icon,
  accent,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent: (t: Theme) => string;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        borderRadius: 2,
        border: (t) => `1px solid ${t.palette.divider}`,
        borderLeft: (t) => `3px solid ${accent(t)}`,
        bgcolor: "background.paper",
        overflow: "hidden",
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ px: 1.25, py: 1 }}>
        <Box sx={{ color: (t) => accent(t), display: "grid", placeItems: "center" }}>{icon}</Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 800, fontSize: "0.82rem", lineHeight: 1.2 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.64rem" }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Stack>
      <Box sx={{ px: 1.25, pb: 1.25 }}>{children}</Box>
    </Box>
  );
}

function UpNextCard({
  workspace,
  subjectLabel,
  bookComplete,
  completing,
  completeError,
  onComplete,
  onPractice,
  onBackToCourses,
}: {
  workspace: TopicWorkspaceResponse;
  subjectLabel: string;
  bookComplete: boolean;
  completing: boolean;
  completeError: string | null;
  onComplete: () => void;
  onPractice: () => void;
  onBackToCourses: () => void;
}) {
  const next = workspace.next;

  return (
    <IntelCard
      title={bookComplete ? "Book complete" : "What to study next"}
      subtitle={bookComplete ? undefined : "Keep the momentum going"}
      icon={
        bookComplete ? (
          <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
        ) : (
          <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
        )
      }
      accent={(t) => (bookComplete ? t.palette.success.main : t.palette.primary.main)}
    >
      {bookComplete ? (
        <Stack spacing={1}>
          <Typography variant="body2" sx={{ fontSize: "0.8rem", lineHeight: 1.5 }}>
            You've read every topic in {subjectLabel}. Revise the "Remember" anchors and attempt PYQs to lock it in.
          </Typography>
          <Button fullWidth size="small" variant="contained" onClick={onPractice} sx={{ fontSize: "0.74rem" }}>
            Practice PYQs
          </Button>
          <Button fullWidth size="small" variant="text" onClick={onBackToCourses} sx={{ fontSize: "0.72rem" }}>
            Back to all courses
          </Button>
        </Stack>
      ) : (
        <Stack spacing={1}>
          {next && (
            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                bgcolor: (t) => `${t.palette.primary.main}0a`,
                border: (t) => `1px solid ${t.palette.primary.main}33`,
              }}
            >
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, fontSize: "0.6rem", letterSpacing: "0.05em" }}>
                NEXT TOPIC
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.8rem", lineHeight: 1.3, mt: 0.15 }}>
                {next.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.66rem" }}>
                Ch. {next.chapter_number} · {next.page_label}
              </Typography>
            </Box>
          )}

          {completeError && (
            <Alert severity="error" sx={{ py: 0, fontSize: "0.7rem" }}>
              {completeError}
            </Alert>
          )}

          <Button
            fullWidth
            size="small"
            variant="contained"
            onClick={onComplete}
            disabled={completing}
            endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />}
            sx={{ fontSize: "0.74rem" }}
          >
            {completing ? "Saving…" : next ? "Mark read & continue" : "Mark as read"}
          </Button>
          <Button
            fullWidth
            size="small"
            variant="outlined"
            startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={onPractice}
            sx={{ fontSize: "0.74rem" }}
          >
            Practice PYQs
          </Button>
        </Stack>
      )}
    </IntelCard>
  );
}

function ReadingSection({ section, index }: { section: ReadingStep; index: number }) {
  const body = section.paragraphs.map((p) => p.text).join("\n\n");

  return (
    <Stack spacing={1.1}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Box
          sx={{
            width: 24,
            height: 24,
            borderRadius: 1.25,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            bgcolor: "text.primary",
            color: "background.paper",
            fontWeight: 800,
            fontSize: "0.72rem",
          }}
        >
          {index + 1}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
            {section.title}
          </Typography>
          {section.page_label && (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.64rem" }}>
              {section.page_label} · ~{section.estimated_minutes} min
            </Typography>
          )}
        </Box>
      </Stack>

      {body && <AnnotatedText text={body} highlights={section.highlights ?? []} />}

      {section.figures?.map((figure) => (
        <FigureBlock key={figure.figure_id} figure={figure} />
      ))}

      {section.takeaway && (
        <Box
          sx={{
            px: 1.25,
            py: 1,
            borderLeft: (t) => `3px solid ${t.palette.warning.main}`,
            bgcolor: (t) => `${t.palette.warning.main}0d`,
            borderRadius: 1,
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, color: "warning.dark", fontSize: "0.68rem" }}>
            Takeaway
          </Typography>
          <Typography variant="caption" sx={{ display: "block", mt: 0.25, lineHeight: 1.5, fontSize: "0.76rem" }}>
            {section.takeaway}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

function CoverImage({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Box
      sx={{
        borderRadius: 1.5,
        overflow: "hidden",
        border: (t) => `1px solid ${t.palette.divider}`,
        minHeight: 140,
        bgcolor: "action.hover",
      }}
    >
      <Box
        component="img"
        src={url}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        sx={{ display: "block", width: "100%", height: "100%", maxHeight: 220, objectFit: "cover" }}
      />
    </Box>
  );
}

function FigureBlock({ figure }: { figure: ReadingFigure }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const captionSx: SxProps<Theme> = { px: 1.25, py: 0.85 };

  return (
    <Box
      component="figure"
      sx={{
        m: 0,
        borderRadius: 1.5,
        overflow: "hidden",
        border: (t) => `1px solid ${t.palette.divider}`,
        bgcolor: (t) => t.palette.surface?.subtle ?? t.palette.background.default,
      }}
    >
      <Box
        component="img"
        src={figure.image_url}
        alt={figure.caption || "Figure"}
        loading="lazy"
        onError={() => setFailed(true)}
        sx={{ display: "block", width: "100%", maxHeight: 340, objectFit: "cover", bgcolor: "action.hover" }}
      />
      {(figure.caption || figure.credit) && (
        <Box component="figcaption" sx={captionSx}>
          {figure.caption && (
            <Typography variant="caption" sx={{ display: "block", fontSize: "0.7rem", lineHeight: 1.4, fontWeight: 600 }}>
              {figure.caption}
            </Typography>
          )}
          {figure.credit && (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6rem" }}>
              {figure.credit}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
