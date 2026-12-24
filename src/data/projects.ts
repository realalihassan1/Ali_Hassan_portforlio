import type { StaticImageData } from "next/image";
import alaya from "@/assets/projects/alaya-eye-care.webp";
import faceAttendance from "@/assets/projects/face-attendance.webp";
import finwise from "@/assets/projects/finwise-ai.webp";
import insight from "@/assets/projects/insight-crm.webp";
import mediguide from "@/assets/projects/mediguide-ai.webp";
import momentum from "@/assets/projects/momentum-international.webp";
import onegpt from "@/assets/projects/onegpt.webp";
import visionary from "@/assets/projects/visionary.webp";

/** A real capture of the running application. Anything else must say what it is in `caption`. */
export type Screenshot = {
  image: StaticImageData;
  alt: string;
  caption?: string;
  /** Short silent recording, with the same proportions as the image. */
  clip?: { src: string; action: string };
};

const SAMPLE = "Real screen, shown with sample data.";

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
  problem?: string;
  approach?: string;
  screenshot?: Screenshot;
  technologies: string[];
  /** Ali's own role. Add only once Ali has confirmed it. */
  contribution?: string;
  github?: string;
  demo?: string;
  /** Longer explanation elsewhere on the page. */
  more?: { text: string; href: string };
  /** Third-party work the project is built on. */
  credit?: { text: string; href: string };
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
    problem: "Everyday computer work is split between apps, files and settings that never talk to each other.",
    approach:
      "A desktop assistant that listens and speaks through the Gemini Live API, shows live system status and accepts typed commands or dropped files. The ONEXA edition customises the theme, the windows and the voice screen.",
    screenshot: {
      image: visionary,
      alt: "ONEXA Visionary desktop app: system gauges and status on the left, a face drawn from connected points in the centre marked Listening, and communication and command panels on the right.",
      clip: { src: "/clips/visionary.webm", action: "Watch the assistant wake up" },
    },
    credit: { text: "Built on Mark LVII by FatihMakes, CC BY-NC 4.0", href: "https://github.com/FatihMakes/Mark-LVII" },
    technologies: ["Python", "PyQt6", "Gemini Live API"],
  },
  {
    slug: "face-attendance",
    name: "Face Recognition Attendance",
    category: "Computer Vision / AI",
    summary:
      "Computer vision that marks attendance live. The camera recognises a student, waits for a blink, then records them as present.",
    problem: "Registers take class time, and a printed photo can fool a simple face match.",
    approach:
      "YuNet detects the face, ArcFace identifies it and facial landmarks track the eyes. A blink turns the box from amber to green. Unknown faces are rejected.",
    screenshot: {
      image: faceAttendance,
      alt: "Live camera view of the attendance app: a green box around Ali Hassan's face, labelled marked, with the match score and one detected blink underneath.",
      caption: "Real recording of the app, a university team project.",
      clip: { src: "/clips/face-attendance.webm", action: "Watch live marking" },
    },
    technologies: ["Python", "FastAPI", "OpenCV", "ONNX Runtime", "React", "TypeScript", "PostgreSQL"],
  },
  {
    slug: "insight-crm",
    name: "Insight CRM",
    category: "Lead Generation / AI Outreach / CRM",
    summary:
      "The foundation of a complete business solution: it finds leads, qualifies them, writes each one a personal email and sends campaigns with safeguards against spam and account blocks.",
    problem: "Writing to every business by hand is slow, while generic bulk email lands in spam and puts the sending account at risk.",
    approach:
      "Gemini drafts from each lead's own details. A person approves, then a queue paces sending, respects limits and honours every opt-out.",
    screenshot: {
      image: insight,
      alt: "CRM pipeline overview with business, email and qualification totals above a table of scored sample leads.",
      caption: SAMPLE,
    },
    technologies: ["Python", "FastAPI", "Next.js", "TypeScript", "SQLite", "Gemini"],
    github: "https://github.com/realalihassan1/lead-insight",
    more: { text: "How it works", href: "#insight-in-detail" },
  },
  {
    slug: "alaya-eye-care",
    name: "Alaya Eye Care",
    category: "Healthcare Technology",
    summary:
      "An eye-examination report builder for a clinic. Findings are recorded for each eye, then printed or exported as a Word document.",
    problem: "Eye examination findings need to be recorded the same way every time and handed over as a clean document.",
    approach:
      "One guided page covers patient details, a left and right eye table and clinical notes, then produces a report ready to print or download.",
    screenshot: {
      image: alaya,
      alt: "Alaya Eye Care examination report form with sample patient details and a table of findings for the left and right eye.",
      caption: SAMPLE,
    },
    technologies: ["Next.js", "React", "JavaScript"],
    demo: "https://alaya-eye-care.vercel.app",
  },
  {
    slug: "momentum-international",
    name: "Momentum International",
    category: "Document AI / Data Extraction",
    summary: "Turns physical paperwork into structured, editable digital records, including handwritten forms.",
    problem: "Paper records mean repeated typing, handwriting that is hard to read and information scattered across files.",
    approach:
      "The system reads printed and handwritten text, extracts fields in context and maps them to records for properties, owners and renters. Verified records export to Excel.",
    screenshot: {
      image: momentum,
      alt: "Two promotional slides for Momentum International. One shows paper documents turning into digital data, the other a completed form with its fields extracted into data cards.",
      caption: "Promotional slides for the project, not screens from the app.",
    },
    technologies: [],
  },
  {
    slug: "mediguide-ai",
    name: "MediGuide AI",
    category: "AI Healthcare Application",
    summary:
      "Turns a guided symptom form into a structured overview with an urgency level, warning signs and questions to take to a doctor.",
    problem: "It is hard to describe symptoms clearly, or to judge how soon to seek help.",
    approach:
      "LangChain turns the form into a structured prompt, validates the model's JSON reply and streams an explanation in the chosen language.",
    screenshot: {
      image: mediguide,
      alt: "MediGuide AI symptom form with fields for age, duration, severity and language beneath a notice that it is not a medical device.",
    },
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
    problem: "Raw income and spending figures do not show what to change next.",
    approach:
      "Expense categories feed fixed calculations, so the numbers never depend on the model. LangChain then turns the results into a structured, readable plan.",
    screenshot: {
      image: finwise,
      alt: "FinWise AI dashboard with the heading Know where your money should go next above a monthly budget form with sample amounts.",
      caption: SAMPLE,
    },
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
    problem: "A chat assistant should open straight into the conversation, without setup or clutter.",
    approach:
      "Streamlit handles the interface while the OpenAI API writes the replies. Chat history lasts for the session and is not kept afterwards.",
    screenshot: {
      image: onegpt,
      alt: "OneGPT chat screen with a New Chat button, recent chats and the prompt How can I help you.",
    },
    technologies: ["Python", "Streamlit", "OpenAI"],
    github: "https://github.com/realalihassan1/ONEGPT-AI",
    demo: "https://onegpt-ai-byah.streamlit.app/",
    note: SLEEPING_DEMO,
  },
];
