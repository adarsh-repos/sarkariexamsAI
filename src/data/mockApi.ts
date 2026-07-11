/**
 * Mock API layer. In production these functions would hit real endpoints; for
 * now they simulate latency and return seeded content. Sagas call into here so
 * swapping in a real backend later means editing only this file.
 */
import type {
  AnalysisResult,
  Concept,
  DashboardData,
  NavigatorMessage,
  OnboardingOptions,
  PracticeQuestion,
  PracticeSession,
  UserProfile,
} from "./types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const defaultProfile: UserProfile = {
  name: "Adarsh",
  targetExam: "BPSC",
  targetPost: "DSP",
  dailyCommitmentHours: 3,
  targetYear: 2027,
};

export async function fetchProfile(): Promise<UserProfile> {
  await delay(300);
  return defaultProfile;
}

export async function fetchDashboard(): Promise<DashboardData> {
  await delay(400);
  return {
    mission: {
      id: "m-fundamental-rights",
      title: "Polity · Fundamental Rights",
      subject: "Polity",
      estimatedMinutes: 43,
      progressPercent: 64,
    },
    metrics: {
      todayProgressPercent: 64,
      revisionDueCount: 8,
      mockPendingCount: 1,
      overallMastery: 72,
      streakDays: 12,
      questionsSolvedToday: 48,
      questionsTargetToday: 75,
      accuracyPercent: 78,
      rank: 1240,
      rankTotal: 28500,
    },
    subjects: [
      { id: "polity", name: "Polity", masteryPercent: 82, accuracyPercent: 84, questionsAttempted: 640, tone: "primary" },
      { id: "history", name: "History", masteryPercent: 68, accuracyPercent: 71, questionsAttempted: 410, tone: "secondary" },
      { id: "geography", name: "Geography", masteryPercent: 74, accuracyPercent: 76, questionsAttempted: 520, tone: "success" },
      { id: "economy", name: "Economy", masteryPercent: 54, accuracyPercent: 61, questionsAttempted: 280, tone: "warning" },
      { id: "science", name: "Science & Tech", masteryPercent: 47, accuracyPercent: 58, questionsAttempted: 190, tone: "error" },
      { id: "currentaffairs", name: "Current Affairs", masteryPercent: 63, accuracyPercent: 66, questionsAttempted: 350, tone: "primary" },
    ],
    weeklyActivity: [
      { label: "Mon", questions: 42 },
      { label: "Tue", questions: 65 },
      { label: "Wed", questions: 38 },
      { label: "Thu", questions: 80 },
      { label: "Fri", questions: 56 },
      { label: "Sat", questions: 92 },
      { label: "Sun", questions: 48 },
    ],
    recentActivity: [
      { id: "a1", title: "Completed: Article 14 — Equality", detail: "Polity · Learn", time: "12m ago", kind: "learn" },
      { id: "a2", title: "Practice set · 15 questions", detail: "Scored 12/15 · 80%", time: "1h ago", kind: "practice" },
      { id: "a3", title: "Mentor planned tomorrow's session", detail: "Pushed DPSP to Wednesday", time: "3h ago", kind: "mentor" },
      { id: "a4", title: "Full mock #14 submitted", detail: "Rank improved by 320", time: "Yesterday", kind: "mock" },
    ],
    upcomingMock: {
      title: "BPSC Prelims · Full Mock #15",
      date: "Tomorrow, 9:00 AM",
      questions: 150,
      durationMinutes: 120,
    },
    journey: {
      currentPhase: "foundation",
      phaseIndex: 0,
      phaseLabel: "Foundation",
      eventsCompletedToday: 1,
      eventsTotalToday: 4,
    },
    todayEvents: [
      {
        id: "ev-1",
        title: "Polity padho — Samvidhan ka Itihas",
        subtitle: "NCERT Class 11, Chapter 2 · page 28–34 padhiye",
        phase: "foundation",
        estimatedMinutes: 20,
        patternTag: "conceptual",
        completed: true,
        actionPath: "/learn",
      },
      {
        id: "ev-2",
        title: "15 sawal practice karo",
        subtitle: "Article 14–18 · Fundamental Rights ke sawal hal karein",
        phase: "foundation",
        estimatedMinutes: 15,
        patternTag: "fact",
        completed: false,
        actionPath: "/practice",
      },
      {
        id: "ev-3",
        title: "8 sawal — Rights aur DPSP ka link",
        subtitle: "Fundamental Rights aur Directive Principles ko jod kar samjho",
        phase: "foundation",
        estimatedMinutes: 12,
        patternTag: "linkage",
        completed: false,
        actionPath: "/practice",
      },
      {
        id: "ev-4",
        title: "Dobara padho — Reasonable Classification",
        subtitle: "Article 14 ka topic — jo aapke mock mein weak tha",
        phase: "foundation",
        estimatedMinutes: 10,
        patternTag: "conceptual",
        completed: false,
        actionPath: "/learn",
      },
    ],
    rootCause: {
      mockLabel: "Mock #8",
      subject: "Indian Polity",
      chapterScorePercent: 52,
      chapter: "Fundamental Rights",
      topic: "Right to Equality (Art. 14–18)",
      subtopic: "Reasonable Classification test",
      patterns: [
        { type: "conceptual", label: "Conceptual", percent: 38, description: "Two-part classification test logic" },
        { type: "fact", label: "Fact-based", percent: 22, description: "Article numbers & exceptions" },
        { type: "application", label: "Application", percent: 28, description: "Case-law linkage questions" },
        { type: "linkage", label: "Linkage", percent: 12, description: "FR ↔ DPSP connections" },
      ],
      ncertFix: {
        classLabel: "Class XI",
        chapter: "Polity Ch. 2 — Rights in the Constitution",
        pages: "pp. 28–34",
        patternType: "conceptual",
        focus: "Reasonable Classification test",
      },
      improvementActions: [
        "Read NCERT XI Polity pp. 28–34 (Conceptual gap)",
        "Practice 15 fact-recall MCQs on Art. 14–18",
        "8 linkage questions: FR ↔ DPSP comparison",
      ],
    },
    recentMocks: [
      { id: "m8", label: "Mock #8", score: 104, maxScore: 200, weakSubject: "Polity", weakChapter: "Fundamental Rights", date: "2 days ago" },
      { id: "m7", label: "Mock #7", score: 98, maxScore: 200, weakSubject: "History", weakChapter: "Modern India", date: "5 days ago" },
      { id: "m6", label: "Mock #6", score: 91, maxScore: 200, weakSubject: "Geography", weakChapter: "Climate", date: "1 week ago" },
    ],
    revisionQueue: [
      {
        id: "rev-1",
        title: "Reasonable Classification test",
        patternType: "conceptual",
        reason: "38% of Mock #8 Polity errors",
        questionCount: 12,
        completed: false,
        actionPath: "/practice",
      },
      {
        id: "rev-2",
        title: "Art. 14–18 fact recall",
        patternType: "fact",
        reason: "Forgotten after 5 days",
        questionCount: 15,
        completed: false,
        actionPath: "/practice",
      },
      {
        id: "rev-3",
        title: "FR ↔ DPSP linkage",
        patternType: "linkage",
        reason: "Application gap from last mock",
        questionCount: 8,
        completed: true,
        actionPath: "/practice",
      },
    ],
    aiRecommendations: [
      {
        id: "ai-1",
        title: "Fix conceptual gap first",
        description: "Read NCERT XI Polity pp. 28–34 before more MCQs on Art. 14–18.",
        actionLabel: "Open NCERT",
        actionPath: "/learn",
        source: "Mock #8 analysis",
      },
      {
        id: "ai-2",
        title: "Take Mock #9 this Sunday",
        description: "You're on track in Foundation phase. A full mock will refresh your pattern profile.",
        actionLabel: "View schedule",
        actionPath: "/mock-schedule",
        source: "Journey planner",
      },
      {
        id: "ai-3",
        title: "Chapter test: Polity",
        description: "Targeted 30-question test on Fundamental Rights before the full mock.",
        actionLabel: "Start chapter test",
        actionPath: "/chapter-test",
        source: "Weak area drill",
      },
    ],
    todayCurrentAffair: {
      articleTitle: "Supreme Court on Article 370 — Key Takeaways for BPSC",
      topic: "Polity",
      readMinutes: 6,
      articlePath: "/current-affairs",
      takeaways: [
        "SC upheld abrogation process; focused on constitutional procedure, not merits of integration.",
        "President's rule + Parliament's role under Art. 370(3) — expect fact-based MCQs on timeline.",
        "Link to federalism: compare with other special-status states for linkage questions.",
      ],
      quizLabel: "Today's CA quiz",
      quizQuestions: 15,
      quizMinutes: 12,
      quizPath: "/practice",
    },
  };
}

export async function fetchConcepts(): Promise<Concept[]> {
  await delay(350);
  return [
    {
      id: "c-preamble",
      breadcrumb: "Polity / Fundamental Rights",
      title: "The Preamble as part of the Constitution",
      index: 1,
      total: 5,
      paragraphs: [
        "The Preamble is the introductory statement of the Constitution that sets out its guiding purpose, principles and philosophy. Although it is not enforceable in a court of law, it serves as the key to understanding the minds of the makers of the Constitution and resolving ambiguities in its provisions.",
        "In the landmark Kesavananda Bharati case (1973), the Supreme Court held that the Preamble is an integral part of the Constitution and can be amended under Article 368, provided the amendment does not destroy the 'basic structure' of the Constitution. This reversed the earlier Berubari Union opinion which had treated the Preamble as not being part of the Constitution.",
      ],
    },
    {
      id: "c-art14",
      breadcrumb: "Polity / Fundamental Rights",
      title: "Article 14 — Equality before Law",
      index: 2,
      total: 5,
      paragraphs: [
        "Article 14 guarantees to every person equality before the law and equal protection of the laws within the territory of India. 'Equality before law' is a negative concept of British origin, while 'equal protection of laws' is a positive concept borrowed from the American Constitution.",
        "The article permits reasonable classification but forbids class legislation. Any classification must be founded on an intelligible differentia and that differentia must have a rational relation to the objective sought to be achieved by the law.",
      ],
    },
  ];
}

/** Compact authoring shape — expanded into full PracticeQuestion objects below. */
interface RawQuestion {
  prompt: string;
  statements?: string[];
  options: string[];
  correct: number; // index into options
  explanation: string;
  source: string;
}

const OPTION_IDS = ["A", "B", "C", "D"] as const;

const POLITY_QUESTIONS: RawQuestion[] = [
  {
    prompt: "Which of the following is/are included in the Fundamental Duties as specified in the Indian Constitution?",
    statements: [
      "To promote harmony and the spirit of common brotherhood",
      "To protect and improve the natural environment",
      "To provide free and compulsory education to children",
    ],
    options: ["1 and 2 only", "1, 2 and 3", "2 and 3 only", "1 only"],
    correct: 0,
    explanation:
      "Statements 1 and 2 are Fundamental Duties under Article 51A. Providing free and compulsory education is a duty of the State (Article 21A / DPSP), not a Fundamental Duty of the citizen — though parents must provide opportunities for education (51A-k).",
    source: "Laxmikanth, Ch. 8 — Fundamental Duties",
  },
  {
    prompt: "Which case is associated with the evolution of the 'Basic Structure' doctrine?",
    options: ["Berubari Union Case", "Golaknath Case", "Kesavananda Bharati Case", "A.K. Gopalan Case"],
    correct: 2,
    explanation:
      "The Basic Structure doctrine was propounded in Kesavananda Bharati v. State of Kerala (1973), limiting Parliament's power to amend the Constitution under Article 368.",
    source: "Laxmikanth, Ch. 10 — Amendment of the Constitution",
  },
  {
    prompt: "Consider the following statements regarding the Preamble:",
    statements: [
      "It is enforceable in a court of law.",
      "It can be amended under Article 368.",
      "The words 'Socialist' and 'Secular' were added by the 42nd Amendment.",
    ],
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 1,
    explanation:
      "The Preamble is not enforceable (so 1 is wrong). It can be amended (Kesavananda) and 'Socialist', 'Secular', 'Integrity' were added by the 42nd Amendment Act, 1976.",
    source: "Laxmikanth, Ch. 4 — Preamble",
  },
  {
    prompt: "Which Article of the Constitution guarantees equality before the law?",
    options: ["Article 14", "Article 19", "Article 21", "Article 32"],
    correct: 0,
    explanation:
      "Article 14 guarantees equality before law and equal protection of laws within the territory of India.",
    source: "Laxmikanth, Ch. 7 — Fundamental Rights",
  },
  {
    prompt: "The 'Directive Principles of State Policy' were borrowed from the Constitution of:",
    options: ["United States", "Ireland", "Canada", "Australia"],
    correct: 1,
    explanation:
      "The concept of DPSP (Part IV) was borrowed from the Irish Constitution, which had in turn copied it from the Spanish Constitution.",
    source: "Laxmikanth, Ch. 1 — Historical Background",
  },
  {
    prompt: "Consider the following statements about the Rajya Sabha:",
    statements: [
      "It is a permanent body not subject to dissolution.",
      "One-third of its members retire every second year.",
      "Its members are directly elected by the people.",
    ],
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 0,
    explanation:
      "The Rajya Sabha is a permanent body; one-third of members retire every two years. Members are indirectly elected by State Legislative Assemblies, so statement 3 is incorrect.",
    source: "Laxmikanth, Ch. 22 — Parliament",
  },
  {
    prompt: "Who is the constitutional head of the Indian State?",
    options: ["Prime Minister", "Chief Justice of India", "President", "Vice-President"],
    correct: 2,
    explanation:
      "The President of India is the constitutional (nominal) head of the State; real executive power is exercised by the Council of Ministers headed by the PM.",
    source: "Laxmikanth, Ch. 17 — President",
  },
  {
    prompt: "The power of judicial review in India is derived from:",
    options: ["Article 13", "Article 21", "Article 356", "Article 370"],
    correct: 0,
    explanation:
      "Article 13 declares that laws inconsistent with Fundamental Rights are void, forming the basis of judicial review.",
    source: "Laxmikanth, Ch. 7 — Fundamental Rights",
  },
  {
    prompt: "Consider the following regarding the office of the Governor:",
    statements: [
      "The Governor is appointed by the President.",
      "The Governor holds office during the pleasure of the President.",
      "A person must be at least 30 years of age to be a Governor.",
    ],
    options: ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"],
    correct: 0,
    explanation:
      "The Governor is appointed by the President and holds office during the President's pleasure. The minimum age to be a Governor is 35 years, so statement 3 is wrong.",
    source: "Laxmikanth, Ch. 30 — Governor",
  },
  {
    prompt: "Which amendment is known as the 'Mini Constitution'?",
    options: ["24th Amendment", "42nd Amendment", "44th Amendment", "73rd Amendment"],
    correct: 1,
    explanation:
      "The 42nd Amendment Act, 1976 made wide-ranging changes and is often called the 'Mini Constitution'.",
    source: "Laxmikanth, Ch. 10 — Amendment of the Constitution",
  },
  {
    prompt: "The Fundamental Right to Constitutional Remedies is provided under:",
    options: ["Article 19", "Article 25", "Article 32", "Article 44"],
    correct: 2,
    explanation:
      "Article 32 provides the right to move the Supreme Court for enforcement of Fundamental Rights. Dr. Ambedkar called it the 'heart and soul' of the Constitution.",
    source: "Laxmikanth, Ch. 7 — Fundamental Rights",
  },
  {
    prompt: "Consider the following statements about the 73rd Constitutional Amendment Act:",
    statements: [
      "It gave constitutional status to Panchayati Raj Institutions.",
      "It added Part IX to the Constitution.",
      "It is applicable to all States and Union Territories without exception.",
    ],
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 0,
    explanation:
      "The 73rd Amendment (1992) gave PRIs constitutional status and added Part IX. It does not apply to certain areas (e.g., Scheduled/Tribal areas), so statement 3 is incorrect.",
    source: "Laxmikanth, Ch. 38 — Panchayati Raj",
  },
  {
    prompt: "Who has the power to grant pardon under Article 72?",
    options: ["Prime Minister", "President", "Chief Justice of India", "Attorney General"],
    correct: 1,
    explanation:
      "Article 72 empowers the President to grant pardons, reprieves, respites or remissions of punishment.",
    source: "Laxmikanth, Ch. 17 — President",
  },
  {
    prompt: "The concept of 'Single Citizenship' in India was borrowed from:",
    options: ["USA", "UK", "Canada", "Australia"],
    correct: 1,
    explanation:
      "India adopted the concept of single citizenship from the British Constitution, unlike the USA's dual citizenship.",
    source: "Laxmikanth, Ch. 6 — Citizenship",
  },
  {
    prompt: "Consider the following about Money Bills:",
    statements: [
      "A Money Bill can be introduced only in the Lok Sabha.",
      "The Rajya Sabha can amend or reject a Money Bill.",
      "The Speaker certifies whether a Bill is a Money Bill.",
    ],
    options: ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"],
    correct: 1,
    explanation:
      "A Money Bill is introduced only in the Lok Sabha and the Speaker certifies it. The Rajya Sabha can only make recommendations within 14 days; it cannot amend or reject it, so statement 2 is wrong.",
    source: "Laxmikanth, Ch. 22 — Parliament",
  },
  {
    prompt: "The Election Commission of India is a:",
    options: [
      "Statutory body",
      "Constitutional body",
      "Executive body",
      "Registered non-profit body",
    ],
    correct: 1,
    explanation:
      "The Election Commission is a constitutional body established under Article 324.",
    source: "Laxmikanth, Ch. 67 — Election Commission",
  },
  {
    prompt: "Which writ is issued to quash the order of a lower court or tribunal?",
    options: ["Habeas Corpus", "Mandamus", "Certiorari", "Quo Warranto"],
    correct: 2,
    explanation:
      "Certiorari is issued by a higher court to quash the order already passed by a lower court, tribunal or quasi-judicial authority.",
    source: "Laxmikanth, Ch. 7 — Fundamental Rights",
  },
  {
    prompt: "Consider the following statements about the Attorney General of India:",
    statements: [
      "He is appointed by the President.",
      "He must be qualified to be a judge of the Supreme Court.",
      "He has the right to vote in Parliament.",
    ],
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 0,
    explanation:
      "The AG is appointed by the President and must be qualified to be a SC judge. He can speak in Parliament but cannot vote, so statement 3 is wrong.",
    source: "Laxmikanth, Ch. 34 — Attorney General",
  },
  {
    prompt: "The 'Right to Education' was made a Fundamental Right by which amendment?",
    options: ["84th Amendment", "86th Amendment", "91st Amendment", "93rd Amendment"],
    correct: 1,
    explanation:
      "The 86th Amendment Act, 2002 inserted Article 21A, making free and compulsory education for children aged 6–14 a Fundamental Right.",
    source: "Laxmikanth, Ch. 7 — Fundamental Rights",
  },
  {
    prompt: "A proclamation of National Emergency under Article 352 must be approved by Parliament within:",
    options: ["14 days", "One month", "Two months", "Six months"],
    correct: 1,
    explanation:
      "A National Emergency proclamation must be approved by both Houses of Parliament within one month from its issue.",
    source: "Laxmikanth, Ch. 16 — Emergency Provisions",
  },
];

export async function fetchPracticeSession(): Promise<PracticeSession> {
  await delay(350);
  const total = POLITY_QUESTIONS.length;
  const questions: PracticeQuestion[] = POLITY_QUESTIONS.map((q, i) => ({
    id: `q-${i + 1}`,
    index: i + 1,
    total,
    subject: "Polity & Governance",
    marks: 2,
    negativeMarks: 0.66,
    prompt: q.prompt,
    statements: q.statements,
    options: q.options.map((text, oi) => ({ id: OPTION_IDS[oi], text })),
    correctOptionId: OPTION_IDS[q.correct],
    explanation: q.explanation,
    source: q.source,
  }));

  return {
    title: "BPSC Prelims · Polity Practice Set",
    durationSeconds: 30 * 60,
    questions,
  };
}

export async function fetchAnalysis(): Promise<AnalysisResult> {
  await delay(450);
  return {
    masteryPercent: 82,
    topicLabel: "Polity: Fundamental Rights — Complete",
    strongAreas: ["Article 14 (Equality)", "Article 21 (Life & Liberty)"],
    needsWork: ["Money Bill Definitions", "Article 19 Exceptions"],
    recommendation: {
      focusTopic: "Article 19 Exceptions",
      targetMasteryPercent: 95,
      curatedQuestionCount: 12,
      estimatedMinutes: 14,
    },
  };
}

export async function fetchNavigatorThread(): Promise<NavigatorMessage[]> {
  await delay(300);
  return [
    {
      id: "n-1",
      author: "navigator",
      text: "Hey Adarsh, looking at your last practice session, you spent 2.5 minutes on Article 19 questions but missed the exceptions clause. Let's clean this up before tomorrow's mock.",
      prompt:
        "Would you like a rapid 5-minute explanation of Article 19 exceptions?",
      actions: [
        { id: "yes", label: "Yes, explain now", variant: "primary" },
        { id: "no", label: "No, keep practicing", variant: "outlined" },
      ],
    },
    {
      id: "n-2",
      author: "navigator",
      text: "I've also updated your study schedule. Tomorrow you mentioned you only have 2 hours, so I've pushed the Directive Principles overview to Wednesday.",
    },
  ];
}

export async function fetchOnboardingOptions(): Promise<OnboardingOptions> {
  await delay(200);
  return {
    exams: ["BPSC", "UPSC", "State PCS"],
    posts: ["DSP", "SDM", "IAS"],
    commitments: ["2 Hours", "3 Hours", "5+ Hours"],
  };
}

export async function generateNavigatorReply(
  _userText: string,
): Promise<NavigatorMessage> {
  await delay(700);
  return {
    id: `n-${Date.now()}`,
    author: "navigator",
    text: "Got it. Here's a focused breakdown: Article 19 guarantees six freedoms, each subject to 'reasonable restrictions'. The exceptions most aspirants miss relate to public order, decency/morality, and security of the State. Want a 3-question check to lock it in?",
    actions: [
      { id: "quiz", label: "Yes, quiz me", variant: "primary" },
      { id: "later", label: "Later", variant: "outlined" },
    ],
  };
}
