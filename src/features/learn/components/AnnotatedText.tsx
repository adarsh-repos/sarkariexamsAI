import { Fragment, useEffect, useRef, useState } from "react";
import { Box, Chip, Tooltip, Typography } from "@mui/material";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { palette } from "@/theme/tokens";
import type { HighlightKind, TextHighlight } from "@/data/api/coursesTypes";

interface KindStyle {
  bg: string;
  border: string;
  ring: string; // "r,g,b" for rgba() rings
  label: string;
}

const KIND_STYLE: Record<HighlightKind, KindStyle> = {
  date: { bg: palette.amber[100], border: palette.amber[500], ring: "245,158,11", label: "Key date" },
  term: { bg: palette.orange[100], border: palette.orange[400], ring: "249,115,22", label: "Key term" },
  person: { bg: palette.violet[100], border: palette.violet[500], ring: "139,92,246", label: "Who is this" },
  fact: { bg: palette.sky[100], border: palette.sky[500], ring: "14,165,233", label: "Exam fact" },
};

const YEAR_TOKEN = "__year__";
const YEAR_MATCH = /^\d{4}$/;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface AnnotatedTextProps {
  text: string;
  highlights: TextHighlight[];
}

/**
 * Renders reading text with inline "smart highlights". Key terms/dates get a
 * marker + dotted underline, gently pulse once when scrolled into view, and
 * reveal a micro-popover explaining why they matter. Only the first occurrence
 * of each term is highlighted to avoid noise.
 */
export function AnnotatedText({ text, highlights }: AnnotatedTextProps) {
  const reducedMotion = usePrefersReducedMotion();

  const yearHint = highlights.find((h) => h.term === YEAR_TOKEN);
  const termMap = new Map<string, TextHighlight>();
  for (const h of highlights) {
    if (h.term !== YEAR_TOKEN) termMap.set(h.term.toLowerCase(), h);
  }

  const parts: string[] = Array.from(termMap.keys())
    .sort((a, b) => b.length - a.length)
    .map((t) => `\\b${escapeRegExp(t)}\\b`);
  if (yearHint) parts.push("\\b1[0-9]{3}\\b");

  if (parts.length === 0) {
    return <BodyText>{text}</BodyText>;
  }

  const regex = new RegExp(`(${parts.join("|")})`, "gi");
  const shown = new Set<string>();
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let order = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const matched = match[0];
    const start = match.index;
    if (start > last) nodes.push(<Fragment key={`t${start}`}>{text.slice(last, start)}</Fragment>);

    const isYear = YEAR_MATCH.test(matched);
    const dedupeKey = isYear ? matched : matched.toLowerCase();
    const annotation: TextHighlight | undefined = isYear
      ? yearHint
        ? { term: matched, note: yearHint.note, kind: "date" }
        : undefined
      : termMap.get(matched.toLowerCase());

    if (annotation && !shown.has(dedupeKey)) {
      shown.add(dedupeKey);
      nodes.push(
        <SmartHighlight
          key={`h${start}`}
          label={matched}
          annotation={annotation}
          order={order++}
          reducedMotion={reducedMotion}
        />,
      );
    } else {
      nodes.push(<Fragment key={`p${start}`}>{matched}</Fragment>);
    }

    last = start + matched.length;
    if (regex.lastIndex === start) regex.lastIndex++;
  }
  if (last < text.length) nodes.push(<Fragment key="tail">{text.slice(last)}</Fragment>);

  return <BodyText>{nodes}</BodyText>;
}

function BodyText({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="body2"
      sx={{ color: "text.primary", lineHeight: 1.7, fontSize: "0.82rem", whiteSpace: "pre-line" }}
    >
      {children}
    </Typography>
  );
}

function SmartHighlight({
  label,
  annotation,
  order,
  reducedMotion,
}: {
  label: string;
  annotation: TextHighlight;
  order: number;
  reducedMotion: boolean;
}) {
  const style = KIND_STYLE[annotation.kind];
  const ref = useRef<HTMLElement>(null);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPulsing(true);
            observer.disconnect();
            window.setTimeout(() => setPulsing(false), 2600);
          }
        });
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const delay = (order % 6) * 0.35;

  return (
    <Tooltip
      arrow
      enterTouchDelay={0}
      leaveTouchDelay={5000}
      placement="top"
      title={
        <Box sx={{ py: 0.25 }}>
          <Chip
            label={style.label}
            size="small"
            sx={{
              height: 16,
              fontSize: "0.55rem",
              fontWeight: 700,
              mb: 0.5,
              bgcolor: style.border,
              color: "#fff",
            }}
          />
          <Typography sx={{ fontWeight: 800, fontSize: "0.72rem", lineHeight: 1.3 }}>{label}</Typography>
          <Typography sx={{ fontSize: "0.68rem", lineHeight: 1.4, opacity: 0.95, mt: 0.15 }}>
            {annotation.note}
          </Typography>
        </Box>
      }
      componentsProps={{
        tooltip: { sx: { maxWidth: 230, px: 1, py: 0.75, borderRadius: 1.5 } },
      }}
    >
      <Box
        component="span"
        ref={ref}
        tabIndex={0}
        role="button"
        aria-label={`${label}: ${annotation.note}`}
        sx={{
          cursor: "help",
          fontWeight: 700,
          color: palette.slate[900],
          bgcolor: style.bg,
          borderBottom: `1.5px dotted ${style.border}`,
          borderRadius: "3px",
          px: "2px",
          mx: "0.5px",
          transition: "background-color 0.15s ease, box-shadow 0.2s ease",
          outline: "none",
          "&:hover, &:focus-visible": {
            bgcolor: style.bg,
            boxShadow: `0 0 0 2px rgba(${style.ring},0.35)`,
          },
          ...(pulsing && {
            animation: `hlPulse 1.1s ease-out ${delay}s 2`,
            "@keyframes hlPulse": {
              "0%": { boxShadow: `0 0 0 0 rgba(${style.ring},0.55)` },
              "70%": { boxShadow: `0 0 0 6px rgba(${style.ring},0)` },
              "100%": { boxShadow: `0 0 0 0 rgba(${style.ring},0)` },
            },
          }),
        }}
      >
        {label}
      </Box>
    </Tooltip>
  );
}
