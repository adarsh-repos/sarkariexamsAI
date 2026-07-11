export type SubjectTone = "primary" | "success" | "warning" | "secondary" | "error";
export type ConceptStatus = "mastered" | "decaying" | "standard" | "locked";

export interface SubjectOption {
  id: string;
  name: string;
  ncertBook: string;
  classLabel: string;
  group: string;
  mastery: number;
  tone: SubjectTone;
}

export interface ConceptNode {
  id: string;
  title: string;
  detail: string;
  ncertPages: string;
  readMinutes: number;
  mastery: number;
  status: ConceptStatus;
  priority?: string;
}

export interface ChapterNode {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  ncertChapter: string;
  concepts: ConceptNode[];
}

export const SUBJECTS: SubjectOption[] = [
  {
    id: "polity",
    name: "Indian Polity & Governance",
    ncertBook: "Indian Constitution at Work",
    classLabel: "Class XI",
    group: "Social Sciences",
    mastery: 78,
    tone: "primary",
  },
  {
    id: "history",
    name: "History",
    ncertBook: "Themes in Indian History",
    classLabel: "Class XII",
    group: "Social Sciences",
    mastery: 63,
    tone: "warning",
  },
  {
    id: "geography",
    name: "Geography",
    ncertBook: "India: Physical Environment",
    classLabel: "Class XI",
    group: "General Studies",
    mastery: 68,
    tone: "secondary",
  },
  {
    id: "economy",
    name: "Economy",
    ncertBook: "Indian Economic Development",
    classLabel: "Class XI",
    group: "General Studies",
    mastery: 55,
    tone: "success",
  },
  {
    id: "science",
    name: "Science & Tech",
    ncertBook: "Science NCERT Essentials",
    classLabel: "Class IX–X",
    group: "General Studies",
    mastery: 60,
    tone: "error",
  },
];

export const GRAPH: Record<string, ChapterNode[]> = {
  polity: [
    {
      id: "framework",
      number: "01",
      title: "Constitutional Framework",
      subtitle: "How British rule shaped the Constitution we inherited",
      ncertChapter: "Ch. 1 — Constitution: Why and How?",
      concepts: [
        {
          id: "hist-bg",
          title: "Historical Background",
          detail: "From Company rule to Crown rule — the Acts you must know",
          ncertPages: "pp. 12–18",
          readMinutes: 12,
          mastery: 90,
          status: "mastered",
        },
        {
          id: "making",
          title: "Making of the Constitution",
          detail: "Constituent Assembly, committees, and the dates that matter",
          ncertPages: "pp. 19–28",
          readMinutes: 15,
          mastery: 47,
          status: "decaying",
          priority: "Read today",
        },
      ],
    },
    {
      id: "federal",
      number: "02",
      title: "The Federal System",
      subtitle: "Union, states, and how power is shared",
      ncertChapter: "Ch. 2 — Federalism",
      concepts: [
        {
          id: "federalism",
          title: "Indian Federalism",
          detail: "Unitary bias, emergencies, and distribution of powers",
          ncertPages: "pp. 30–38",
          readMinutes: 14,
          mastery: 24,
          status: "locked",
          priority: "Complete Chapter 1 first",
        },
      ],
    },
  ],
  history: [
    {
      id: "ancient",
      number: "01",
      title: "Ancient India",
      subtitle: "Sources, mahajanapadas, and empires",
      ncertChapter: "Ch. 1 — Bricks, Beads and Bones",
      concepts: [
        {
          id: "mauryan",
          title: "Mauryan Empire",
          detail: "Administration, dhamma, and Ashokan edicts",
          ncertPages: "pp. 20–32",
          readMinutes: 14,
          mastery: 62,
          status: "standard",
        },
        {
          id: "gupta",
          title: "Gupta Age",
          detail: "Polity, literature, science, and culture",
          ncertPages: "pp. 33–42",
          readMinutes: 12,
          mastery: 41,
          status: "decaying",
          priority: "Revise today",
        },
      ],
    },
  ],
  geography: [
    {
      id: "physical",
      number: "01",
      title: "Physical Geography",
      subtitle: "Landforms, climate, and drainage",
      ncertChapter: "Ch. 1 — India: Location",
      concepts: [
        {
          id: "mountains",
          title: "Himalayan System",
          detail: "Formation, ranges, passes, and divisions",
          ncertPages: "pp. 8–16",
          readMinutes: 12,
          mastery: 68,
          status: "standard",
        },
        {
          id: "monsoon",
          title: "Indian Monsoon",
          detail: "Mechanism, jet streams, and variability",
          ncertPages: "pp. 24–30",
          readMinutes: 11,
          mastery: 52,
          status: "decaying",
          priority: "Practice maps",
        },
      ],
    },
  ],
  economy: [
    {
      id: "basics",
      number: "01",
      title: "Economic Basics",
      subtitle: "National income, inflation, and fiscal policy",
      ncertChapter: "Ch. 1 — Indian Economy on the Eve of Independence",
      concepts: [
        {
          id: "inflation",
          title: "Inflation",
          detail: "Types, causes, effects, and policy response",
          ncertPages: "pp. 10–18",
          readMinutes: 10,
          mastery: 55,
          status: "standard",
        },
        {
          id: "budget",
          title: "Budgeting",
          detail: "Receipts, expenditure, deficits, and FRBM",
          ncertPages: "pp. 40–48",
          readMinutes: 13,
          mastery: 38,
          status: "decaying",
          priority: "Weak area",
        },
      ],
    },
  ],
  science: [
    {
      id: "tech",
      number: "01",
      title: "Science & Technology",
      subtitle: "Biotech, space, defence, and IT",
      ncertChapter: "Ch. 1 — Overview",
      concepts: [
        {
          id: "space",
          title: "Indian Space Programme",
          detail: "Launch vehicles, satellites, and missions",
          ncertPages: "pp. 14–22",
          readMinutes: 11,
          mastery: 60,
          status: "standard",
        },
        {
          id: "biotech",
          title: "Biotechnology Basics",
          detail: "Genetics, vaccines, and applications",
          ncertPages: "pp. 30–36",
          readMinutes: 10,
          mastery: 44,
          status: "decaying",
          priority: "Recall needed",
        },
      ],
    },
  ],
};

export function chapterProgress(chapter: ChapterNode) {
  const done = chapter.concepts.filter((c) => c.status === "mastered").length;
  return { done, total: chapter.concepts.length, pct: Math.round((done / chapter.concepts.length) * 100) };
}

export function nextReadableConcept(chapter: ChapterNode): ConceptNode | null {
  const unlocked = chapter.concepts.find((c) => c.status !== "locked" && c.status !== "mastered");
  if (unlocked) return unlocked;
  return chapter.concepts.find((c) => c.status !== "locked") ?? null;
}

export function shortSubjectName(name: string) {
  return name.replace("Indian ", "").replace(" & Governance", "");
}
