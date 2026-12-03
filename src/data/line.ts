/**
 * Everything the home page says, in one file.
 *
 * Each card says where it can be checked. A card with `check.href` links to a
 * public page about the product or site; a card without one says plainly that
 * there is nothing public to open (résumé only, private repository).
 *
 * Facts come from the résumé (Mohammad_Aosaf_Resume.pdf, copied to
 * public/resume.pdf on 2026-12-02) and from the public pages read on
 * 2026-12-02: chirongrid.ai/om, chat.theogrid.ai, sidrasteel.com, qlu.ai.
 * Do not add architecture detail (agent counts, data-domain counts, pipeline
 * internals): PRODUCT.md excludes it. Do not add figures that are not on the
 * résumé or a public page.
 */

export type LineId = "work" | "research" | "personal";

export interface LineDef {
  id: LineId;
  /** Section heading and chooser name. */
  name: string;
  /** Thick = built or architected for an employer. Thin = my own work. */
  weight: "thick" | "thin";
  /** Chooser row: the few words shown under the name. */
  blurb: string;
  /** Chooser row: the full description, read out by screen readers only. */
  tile: string;
  /** Chooser row: who the work was for, read out by screen readers only. */
  legend: string;
}

export const LINES: Record<LineId, LineDef> = {
  work: {
    id: "work",
    name: "Work experience",
    weight: "thick",
    blurb: "Four jobs, 2023 to now",
    tile: "Four jobs, from React intern to leading engineering at QLU.ai, and now MindHYVE.ai™.",
    legend: "Employer work",
  },
  research: {
    id: "research",
    name: "Research and education",
    weight: "thin",
    blurb: "Degree, paper, SemEval entry",
    tile: "My degree, a research paper on political bias in news, and a SemEval entry.",
    legend: "My own work",
  },
  personal: {
    id: "personal",
    name: "Personal work",
    weight: "thin",
    blurb: "Workshop website and software",
    tile: "Outside my job: a website and software for a metal fabrication workshop.",
    legend: "My own work",
  },
};

export const LINE_ORDER: LineId[] = ["work", "research", "personal"];

export interface Check {
  /** Words on the card, e.g. "Product page: qlu.ai". */
  label: string;
  /** Present only when a public page exists to open. */
  href?: string;
}

interface Base {
  line: LineId;
}

export interface HeadStop extends Base {
  kind: "head";
  title: string;
  body: string;
}

export interface CardStop extends Base {
  kind: "card";
  id: string;
  title: string;
  role?: string;
  /** Dates for a role, or a status such as "Live" for personal work. */
  when?: string;
  body?: string;
  check: Check;
  /** maintained: kept running, not built; drawn as a dashed card. */
  variant?: "main" | "maintained";
  /** A product that belongs to the employer stop above it. */
  child?: boolean;
  /** Short attribution tag printed in the card, e.g. "Employer product". */
  tag?: string;
}

export interface ResultsStop extends Base {
  kind: "results";
  title: string;
  rows: { figure: string; text: string }[];
}

export interface StampStop extends Base {
  kind: "stamp";
  text: string;
}

export type Stop = HeadStop | CardStop | ResultsStop | StampStop;

export const STOPS: Stop[] = [
  {
    line: "work",
    kind: "head",
    title: "Work experience",
    body: "Oldest first. Cards marked Maintained are products I look after but did not build.",
  },
  {
    line: "work",
    kind: "card",
    id: "hexa-it",
    title: "Hexa IT",
    role: "React Developer Intern",
    when: "Jun to Aug 2023",
    body: "Built reusable React components and user-facing features for production web apps, connected to REST APIs.",
    check: { label: "From my résumé" },
  },
  {
    line: "work",
    kind: "card",
    id: "thy-reality",
    title: "Thy Reality",
    role: "Full Stack Engineer",
    when: "May to Sep 2024",
    body: "A platform for buying and trading property shares with cryptocurrency, plus its React Native companion app.",
    check: { label: "From my résumé" },
  },
  {
    line: "work",
    kind: "card",
    id: "qlu",
    title: "QLU.ai",
    role: "Senior Full Stack Engineer",
    when: "Sep 2024 to Jan 2026",
    body: "Led engineering for a business unit of three products: Dialer, Outreach and AI Voice SDR. Managed 3 developers and 2 QA engineers, and moved 1,500+ users to a new system with zero downtime.",
    tag: "Employer product",
    check: { label: "Product page: qlu.ai", href: "https://www.qlu.ai/" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    id: "qlu-dialer",
    title: "Dialer",
    when: "At QLU.ai",
    body: "A Twilio-based dialer for high-volume recruitment calls. I built it, including its real-time call events.",
    check: { label: "Product page: qlu.ai/dialer", href: "https://www.qlu.ai/dialer" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    id: "qlu-outreach",
    title: "Outreach",
    when: "At QLU.ai",
    body: "An outreach automation platform. I owned the architecture: an event-driven system with workflows, scheduling and real-time updates.",
    check: { label: "Product page: qlu.ai/outreach", href: "https://www.qlu.ai/outreach" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    id: "qlu-voice-sdr",
    title: "AI Voice SDR",
    when: "At QLU.ai",
    body: "I engineered it on top of the Dialer. It places outbound recruitment calls on its own, with real-time, low-latency conversation flows.",
    check: { label: "From my résumé" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    id: "qlu-people-search",
    title: "AI People Search",
    when: "At QLU.ai",
    body: "Also at QLU: I delivered key features for its core product, natural-language candidate search, and improved its query performance by up to 90%.",
    check: { label: "Product page: qlu.ai", href: "https://www.qlu.ai/" },
  },
  {
    line: "work",
    kind: "card",
    id: "mindhyve",
    title: "MindHYVE.ai™",
    role: "Full-Stack & AI Engineer",
    when: "Jan 2026 to present",
    body: "Full-stack and AI engineering on MindHYVE's Agentic AI products. I architected and shipped ChironAI™ OM, and I look after TheoAI™ in production.",
    tag: "Employer",
    check: { label: "From my résumé" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    id: "chironai-om",
    title: "ChironAI™ OM",
    when: "At MindHYVE.ai",
    tag: "Employer product",
    body: "An agentic healthcare operating system for occupational medicine, built as a multi-tenant platform. I architected and shipped it. MindHYVE owns it, not me.",
    check: { label: "Product page: chirongrid.ai/om", href: "https://chirongrid.ai/om/" },
  },
  {
    line: "work",
    kind: "card",
    child: true,
    variant: "maintained",
    id: "theoai",
    title: "TheoAI™",
    when: "At MindHYVE.ai",
    tag: "Maintained, not built",
    body: "MindHYVE's Agentic AI product for Islamic knowledge. I look after it in production and am the escalation point when something breaks. I did not build it.",
    check: { label: "Product page: chat.theogrid.ai", href: "https://chat.theogrid.ai/" },
  },
  { line: "work", kind: "stamp", text: "Present day" },

  {
    line: "research",
    kind: "head",
    title: "Research and education",
    body: "My own work, with no employer involved. Where there is nothing public to open, the card says so.",
  },
  {
    line: "research",
    kind: "card",
    id: "fast-nuces",
    title: "FAST-NUCES",
    role: "Bachelor of Computer Science",
    when: "2020 to 2024",
    body: "National University of Computer and Emerging Sciences, Islamabad. CGPA 3.44.",
    check: { label: "From my résumé" },
  },
  {
    line: "research",
    kind: "card",
    id: "newsbiasdetect",
    title: "NewsBiasDetect",
    role: "Author",
    when: "2023 to 2024",
    body: "My final-year research on political bias in Pakistani news. I built and hand-annotated the dataset, fine-tuned four transformer models and wrote it up as an IEEE-format paper.",
    check: { label: "Résumé only, no public link yet" },
  },
  {
    line: "research",
    kind: "results",
    title: "NewsBiasDetect results",
    rows: [
      { figure: "1,000", text: "political news articles in a dataset I built and annotated by hand" },
      { figure: "4", text: "transformer models fine-tuned and compared: RoBERTa, BERT, DistilBERT and DistilRoBERTa" },
      { figure: "0.796", text: "accuracy for the best of them, RoBERTa (F1 0.767)" },
    ],
  },
  {
    line: "research",
    kind: "card",
    id: "semeval",
    title: "SemEval 2024 Task 1",
    when: "Shared task",
    body: "English Semantic Textual Relatedness: a BERT-based system that scores how similar two sentences are.",
    check: { label: "Résumé only, no public link yet" },
  },

  {
    line: "personal",
    kind: "head",
    title: "Personal work",
    body: "What I build outside my job: a website and software for a metal and aluminium fabrication workshop in Islamabad.",
  },
  {
    line: "personal",
    kind: "card",
    id: "sidra-site",
    title: "Sidra Steel website",
    when: "Live",
    body: "A catalogue with a WhatsApp ordering flow for the workshop.",
    check: { label: "Live site: sidrasteel.com", href: "https://sidrasteel.com/" },
  },
  {
    line: "personal",
    kind: "card",
    id: "shoperp",
    title: "ShopERP",
    when: "Built, not deployed",
    body: "A shop-management system for the workshop: quotes and jobs, stock and purchasing, production and job costing, accounts, payroll, invoices and a dashboard of how the business is doing. It runs in the browser and keeps its data on the device, so I have not put it into use.",
    check: { label: "Private repository" },
  },
  {
    line: "personal",
    kind: "card",
    id: "shopmanager",
    title: "ShopManager",
    when: "Built",
    body: "A job manager for the workshop that installs on a phone: jobs, quotes, payments and stock for a metal fabrication shop. ShopERP grew out of it.",
    check: { label: "Private repository" },
  },
  {
    line: "personal",
    kind: "card",
    id: "window-quote",
    title: "Window quote",
    when: "Built",
    body: "A quoting tool for aluminium windows and doors. It prices a job from the workshop's own rates and margin and produces a PDF quotation. It installs on a phone and is plain HTML with no build step.",
    check: { label: "Private repository" },
  },
];

/** The first screen is the name and one sentence. Nothing else sits under it. */
export const HERO = {
  name: "Mohammad Aosaf",
  strap: "AI and full-stack engineer. I build production agentic AI systems, end to end.",
};

export const CLOSE = {
  title: "Got a role or a project?",
  body: "Email is the best way to reach me. My résumé has the full record.",
};

/** Email, résumé, GitHub and LinkedIn only. The phone number never appears. */
export const CONTACT = {
  email: "mailto:mohammadaosaf@gmail.com",
  resume: "/resume.pdf",
  github: "https://github.com/Hertz-7",
  linkedin: "https://linkedin.com/in/mohammad-aosaf",
};
