import type { ChapterNode, ConceptNode } from "./courseGraph";

export interface ContentSection {
  title: string;
  body: string;
  takeaway: string;
  bullets?: string[];
  timeline?: Array<{ year: string; label: string; detail: string }>;
}

export interface NcertContent {
  ncertRef: string;
  readMinutes: number;
  intro: string;
  covered: string[];
  sections: ContentSection[];
  examTips: string[];
  quickCheck: Array<{ question: string; hint: string }>;
}

export const NCERT_CONTENT: Record<string, NcertContent> = {
  "hist-bg": {
    ncertRef: "NCERT Class XI · Indian Constitution at Work · pp. 12–18",
    readMinutes: 12,
    intro:
      "Before studying the Constitution itself, you need one clear story: how did British control over India change from a trading company to direct Crown rule? Every major Act is a step in that story. Once you see the pattern, facts become easy to remember.",
    covered: ["Company rule", "Regulating Act 1773", "Pitt's India Act 1784", "Charter Acts", "Crown rule 1858"],
    sections: [
      {
        title: "Start here — the big picture",
        body:
          "From 1600 to 1857, power slowly moved away from the East India Company's directors in London and toward the British Parliament and Crown. Early on, the Company ran India like a business. By 1858, after the Revolt of 1857, the British government took direct charge.",
        takeaway: "Every Act = less Company freedom + more British government control.",
        bullets: [
          "Company era (1757–1857): trade + administration mixed together",
          "Regulating Acts: Parliament starts supervising the Company",
          "Charter Acts: Company's commercial role shrinks; legislature grows",
          "1858: Company rule ends — India ruled directly by the Crown",
        ],
      },
      {
        title: "The Acts — what each one actually did",
        body:
          "You do not need to memorise every clause. Focus on what changed after each Act — who got more power, and what new institution was created.",
        takeaway: "Ask after every Act: Who gained power? What new office or right was created?",
        timeline: [
          {
            year: "1773",
            label: "Regulating Act",
            detail: "First parliamentary control. Governor-General of Bengal recognised. Supreme Court at Calcutta.",
          },
          {
            year: "1784",
            label: "Pitt's India Act",
            detail: "Dual system: Board of Control (politics) + Court of Directors (commerce).",
          },
          {
            year: "1833",
            label: "Charter Act",
            detail: "Governor-General of India (all presidencies). Law member in Council. Company loses trade monopoly.",
          },
          {
            year: "1853",
            label: "Charter Act",
            detail: "Open competition for civil services. Legislative separation begins.",
          },
          {
            year: "1858",
            label: "Govt. of India Act",
            detail: "Company rule ends. Secretary of State for India + India Council. Viceroy represents Crown.",
          },
        ],
      },
      {
        title: "How to remember for the exam",
        body:
          "BPSC often asks: which Act created which office, or what changed after 1857. Build a mental timeline first, then attach one fact per year. Elimination becomes easy when you know the sequence.",
        takeaway: "Timeline first → one headline fact per Act → then read details only if needed.",
        bullets: [
          "1773 = Regulation begins (GG of Bengal)",
          "1784 = Dual control (Board of Control)",
          "1833 = Centralisation (GG of India)",
          "1858 = Crown rule (Secretary of State)",
        ],
      },
    ],
    examTips: [
      "Prelims favourite: Match the Act with the reform (e.g., open competition → 1853).",
      "Don't confuse Regulating Act (1773) with Pitt's India Act (1784) — first vs dual control.",
      "After 1858, the Company existed only to wind up affairs — it no longer governed India.",
    ],
    quickCheck: [
      {
        question: "Which Act first recognised the Governor-General of Bengal?",
        hint: "Think 1773 — the first step toward regulation.",
      },
      {
        question: "What ended the East India Company's rule over India?",
        hint: "After the 1857 revolt — which year?",
      },
      {
        question: "Which Act introduced open competition for the civil services?",
        hint: "Mid-19th century — before Crown rule.",
      },
    ],
  },
  making: {
    ncertRef: "NCERT Class XI · Indian Constitution at Work · pp. 19–28",
    readMinutes: 15,
    intro:
      "India's Constitution was not written in one room by one person. It was debated, drafted in committees, and adopted over nearly three years. Understanding the process helps you answer both factual and conceptual questions.",
    covered: ["Cabinet Mission Plan", "Constituent Assembly", "Drafting Committee", "Objectives Resolution", "Key dates"],
    sections: [
      {
        title: "How the Constituent Assembly was formed",
        body:
          "The Assembly was set up under the Cabinet Mission Plan (1946). Members were elected indirectly by provincial assemblies. Muslim League initially boycotted, then joined. The Assembly had to frame a Constitution for a free India while British rule was still formally in place.",
        takeaway: "Cabinet Mission Plan → Constituent Assembly → committees handle details.",
        bullets: [
          "1946: Cabinet Mission recommends Constituent Assembly",
          "Indirect election by provincial legislatures",
          "December 1946: First meeting; Objectives Resolution moved",
        ],
      },
      {
        title: "Committees and the Drafting Committee",
        body:
          "Specialised committees worked on rights, union powers, minorities, provinces, and drafting. The Drafting Committee — chaired by Dr. B. R. Ambedkar — turned committee reports into legal text. Ambedkar is central, but the Constitution emerged from collective committee work.",
        takeaway: "Committees draft parts → Drafting Committee assembles the final text.",
        bullets: [
          "Union Powers Committee — centre–state relations",
          "Fundamental Rights Sub-Committee",
          "Drafting Committee (7 members) — chaired by Ambedkar",
        ],
      },
      {
        title: "Dates you must not mix up",
        body:
          "Two dates confuse many students: adoption vs enforcement. The Constitution was adopted on 26 November 1949 (when the text was finalised). It came into force on 26 January 1950 (when it became the law of the land). Republic Day marks enforcement, not adoption.",
        takeaway: "26 Nov 1949 = adopted · 26 Jan 1950 = came into force.",
        timeline: [
          { year: "Dec 1946", label: "Objectives Resolution", detail: "Guiding principles; later shaped the Preamble." },
          { year: "Nov 1949", label: "Adoption", detail: "Constitution adopted by the Assembly." },
          { year: "Jan 1950", label: "Enforcement", detail: "Constitution comes into force — Republic Day." },
        ],
      },
    ],
    examTips: [
      "Who moved the Objectives Resolution? Dr. Rajendra Prasad presided; Ambedkar chaired Drafting Committee — don't swap roles.",
      "26 November vs 26 January is a classic trap question.",
      "Constituent Assembly was not a sovereign body in the British sense — it operated under the Cabinet Mission framework.",
    ],
    quickCheck: [
      {
        question: "Under which plan was the Constituent Assembly formed?",
        hint: "1946 mission from Britain.",
      },
      {
        question: "Who chaired the Drafting Committee?",
        hint: "Father of the Indian Constitution.",
      },
      {
        question: "What is the difference between 26 November 1949 and 26 January 1950?",
        hint: "Adopted vs came into force.",
      },
    ],
  },
};

export function buildFallbackContent(concept: ConceptNode, chapter: ChapterNode): NcertContent {
  return {
    ncertRef: `NCERT · ${chapter.ncertChapter} · ${concept.ncertPages}`,
    readMinutes: concept.readMinutes,
    intro: `${concept.title} is part of ${chapter.title}. ${concept.detail} Read slowly, note key terms, and use the takeaway at the end of each section before moving on.`,
    covered: [chapter.title, concept.title, "Key definitions", "Exam relevance"],
    sections: [
      {
        title: "What this topic is about",
        body: concept.detail,
        takeaway: "Understand the main idea before memorising facts.",
        bullets: ["Read the NCERT pages once without highlighting", "Mark definitions and examples", "Note any comparisons with other topics"],
      },
      {
        title: "What to focus on for BPSC",
        body: `While reading ${concept.ncertPages}, look for definitions, causes, features, and examples. These become MCQ options or short-answer points.`,
        takeaway: "Every paragraph = definition, feature, example, or consequence.",
      },
    ],
    examTips: ["Revise this topic within 24 hours for better retention.", "Attempt 5–10 PYQs after reading."],
    quickCheck: [
      { question: `What is the central idea of ${concept.title}?`, hint: "Explain in your own words." },
      { question: `How does this connect to ${chapter.title}?`, hint: "Think chapter theme." },
    ],
  };
}
