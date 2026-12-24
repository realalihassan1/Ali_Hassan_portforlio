import type { StaticImageData } from "next/image";
import alaya from "@/assets/projects/alaya-eye-care.webp";
import cuibex from "@/assets/projects/cuibex-crm.webp";
import faceAttendance from "@/assets/projects/face-attendance.webp";
import finwise from "@/assets/projects/finwise-ai.webp";
import mediguide from "@/assets/projects/mediguide-ai.webp";
import onegpt from "@/assets/projects/onegpt.webp";
import visionary from "@/assets/projects/visionary.webp";

/** A real capture of the running application, never a mockup. */
export type Screenshot = { image: StaticImageData; alt: string; sampleData?: boolean };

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
    },
    credit: { text: "Built on Mark LVII by FatihMakes, CC BY-NC 4.0", href: "https://github.com/FatihMakes/Mark-LVII" },
    technologies: ["Python", "PyQt6", "Gemini Live API"],
  },
  {
    slug: "face-attendance",
    name: "Face Recognition Attendance",
    category: "Computer Vision / AI",
    summary:
      "A university team project that marks attendance from a webcam. It matches enrolled faces, rejects unknown people and asks for a blink before recording anyone as present.",
    problem: "Calling a register takes class time, and a simple face match can be fooled by a stranger or a photo.",
    approach:
      "YuNet finds the face and ArcFace compares it with enrolled students. Unclear matches go to a teacher for review, and face templates are stored encrypted, with consent and an expiry date.",
    screenshot: {
      image: faceAttendance,
      alt: "FaceAttend teacher console showing one class session with present, late and absent totals above a table of sample students.",
      sampleData: true,
    },
    technologies: ["Python", "FastAPI", "OpenCV", "ONNX Runtime", "React", "TypeScript", "PostgreSQL"],
  },
  {
    slug: "cuibex-crm",
    name: "CUIBEX CRM",
    category: "AI Engineering / CRM / Business Automation",
    summary:
      "Finds businesses across several map sources, enriches and qualifies them from their websites, then drafts outreach emails that a person reviews before sending.",
    problem: "Finding suitable businesses, checking their websites and writing to each one by hand is slow.",
    approach:
      "A FastAPI service merges results from Foursquare, OpenStreetMap and Overture, scores each lead and drafts emails with Gemini. The Next.js workspace keeps a person in charge of what is sent.",
    screenshot: {
      image: cuibex,
      alt: "CRM pipeline overview with business, email and qualification totals above a table of scored sample leads.",
      sampleData: true,
    },
    technologies: ["Python", "FastAPI", "Next.js", "TypeScript", "SQLite", "Gemini"],
    github: "https://github.com/realalihassan1/lead-insight",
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
      sampleData: true,
    },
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
      "Nine expense categories feed fixed calculations, so the numbers never depend on the model. LangChain then turns the results into a structured, readable plan.",
    screenshot: {
      image: finwise,
      alt: "FinWise AI dashboard with the heading Know where your money should go next above a monthly budget form with sample amounts.",
      sampleData: true,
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
