/**
 * Single source of truth for the project archive.
 * Every claim here was checked against the project source code.
 * Leave a field out rather than guess: the UI hides whatever is missing.
 */
export type Project = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  technologies: string[];
  /** Ali's own role. Add only once Ali has confirmed it. */
  contribution?: string;
  github?: string;
  demo?: string;
  /** Short note shown beside the links, e.g. a disclaimer. */
  note?: string;
};

const SLEEPING_DEMO = "The demo may take a moment to wake.";

export const projects: Project[] = [
  {
    slug: "visionary",
    name: "ONEXA Visionary",
    category: "AI Assistant / Multimodal AI",
    summary:
      "An intelligent personal assistant developed for the ONEXA ecosystem, inspired by the concept of Jarvis.",
    technologies: [],
  },
  {
    slug: "face-attendance",
    name: "Face Recognition Attendance",
    category: "Computer Vision / AI",
    summary:
      "A university team project that marks attendance from a webcam. It matches enrolled faces, rejects unknown people and asks for a blink before recording anyone as present.",
    technologies: ["Python", "FastAPI", "OpenCV", "ONNX Runtime", "React", "TypeScript", "PostgreSQL"],
  },
  {
    slug: "cuibex-crm",
    name: "CUIBEX CRM",
    category: "AI Engineering / CRM / Business Automation",
    summary:
      "Finds businesses across several map sources, enriches and qualifies them from their websites, then drafts outreach emails that a person reviews before sending.",
    technologies: ["Python", "FastAPI", "Next.js", "TypeScript", "SQLite", "Gemini"],
    github: "https://github.com/realalihassan1/lead-insight",
  },
  {
    slug: "alaya-eye-care",
    name: "Alaya Eye Care",
    category: "Healthcare Technology",
    summary:
      "An eye-examination report builder for a clinic. Findings are recorded for each eye, then printed or exported as a Word document.",
    technologies: ["Next.js", "React", "JavaScript"],
    demo: "https://alaya-eye-care.vercel.app",
  },
  {
    slug: "momentum-international",
    name: "Momentum International",
    category: "Digital Solutions / Software Development",
    summary: "Case study in preparation.",
    technologies: [],
  },
  {
    slug: "mediguide-ai",
    name: "MediGuide AI",
    category: "AI Healthcare Application",
    summary:
      "Turns a guided symptom form into a structured overview with an urgency level, warning signs and questions to take to a doctor.",
    technologies: ["Python", "Streamlit", "LangChain", "OpenAI"],
    github: "https://github.com/realalihassan1/mediguide-ai",
    demo: "https://mediguide-ai-byah.streamlit.app/",
    note: `Educational prototype. It does not replace professional medical diagnosis. ${SLEEPING_DEMO}`,
  },
  {
    slug: "finwise-ai",
    name: "FinWise AI",
    category: "AI / Financial Technology",
    summary:
      "Takes monthly income and spending, calculates the ratios in plain Python, then asks a language model for priorities and a plan for next month.",
    technologies: ["Python", "Streamlit", "LangChain", "OpenAI"],
    github: "https://github.com/realalihassan1/FinWise-AI-ah",
    demo: "https://finwise-ai-byah.streamlit.app/",
    note: `Educational prototype, not financial advice. ${SLEEPING_DEMO}`,
  },
  {
    slug: "onegpt",
    name: "ONEGPT",
    category: "Generative AI / LLM Applications",
    summary: "A conversational assistant with a focused chat interface, built on the OpenAI API.",
    technologies: ["Python", "Streamlit", "OpenAI"],
    github: "https://github.com/realalihassan1/ONEGPT-AI",
    demo: "https://onegpt-ai-byah.streamlit.app/",
    note: SLEEPING_DEMO,
  },
];
