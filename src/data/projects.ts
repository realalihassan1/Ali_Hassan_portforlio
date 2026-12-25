import type { StaticImageData } from "next/image";
import alaya from "@/assets/projects/alaya-eye-care.webp";
import cuibex from "@/assets/projects/cuibex-crm.webp";
import faceAttendance from "@/assets/projects/face-attendance.webp";
import finwise from "@/assets/projects/finwise-ai.webp";
import insight from "@/assets/projects/insight.webp";
import mediguide from "@/assets/projects/mediguide-ai.webp";
import momentum from "@/assets/projects/momentum-international.webp";
import onegpt from "@/assets/projects/onegpt.webp";
import visionary from "@/assets/projects/visionary.webp";

/** A real capture of the running application. Anything else must say what it is in `caption`. */
export type Screenshot = {
  image: StaticImageData;
  alt: string;
  caption?: string;
  /** Short silent recording, with the same proportions as the image. It runs at double speed up to `quickUntil` seconds. */
  clip?: { src: string; action: string; quickUntil?: number };
};

/**
 * Single source of truth for the project archive.
 * Every claim here was checked against the project source code.
 * Leave a field out rather than guess: the UI hides whatever is missing.
 */
export type Project = {
  slug: string;
  /** The room it stands in. "paper" is cream; the others are painted. */
  room?: "paper" | "green" | "rose";
  /** Where its screen stands. "theatre" is centred, with the text beneath. */
  stage: "theatre" | "left" | "right";
  name: string;
  category: string;
  summary: string;
  screenshot?: Screenshot;
  technologies: string[];
  github?: string;
  demo?: string;
  /** Longer explanation elsewhere on the page. */
  more?: { text: string; href: string };
  /** Third-party work the project is built on. */
  credit?: { text: string; href: string };
  /** Short note shown beside the links, e.g. a disclaimer. */
  note?: string;
};

export const projects: Project[] = [
  {
    slug: "visionary",
    stage: "theatre",
    name: "ONEXA Visionary",
    category: "AI assistant",
    summary: "A desktop assistant that listens, speaks and acts, inspired by Jarvis.",
    screenshot: {
      image: visionary,
      alt: "ONEXA Visionary desktop app: system gauges and status on the left, a face drawn from connected points in the centre marked Listening, and communication and command panels on the right.",
      clip: { src: "/clips/visionary.mp4", action: "Watch it wake up", quickUntil: 2.9 },
    },
    more: { text: "The science", href: "#visionary-science" },
    credit: { text: "Based on Mark LVII by FatihMakes, CC BY-NC 4.0", href: "https://github.com/FatihMakes/Mark-LVII" },
    technologies: ["Python", "PyQt6", "Gemini Live API"],
  },
  {
    slug: "face-attendance",
    stage: "right",
    name: "Face Recognition Attendance",
    category: "Computer vision",
    summary: "Marks attendance live. It recognises a face, waits for a blink, then records the student. I enrolled university fellows and presented it to faculty.",
    screenshot: {
      image: faceAttendance,
      alt: "Live camera view of the attendance app: a green box around Ali Hassan's face, labelled marked, with the match score and one detected blink underneath.",
      caption: "Real recording of the app.",
      clip: { src: "/clips/face-attendance.mp4", action: "Watch live marking" },
    },
    technologies: ["Python", "OpenCV", "ONNX Runtime", "FastAPI", "React"],
  },
  {
    slug: "insight",
    stage: "theatre",
    room: "paper",
    name: "Insight",
    category: "Lead generation",
    summary: "The tool ONEXA uses for its own leads and personal outreach, offering businesses AI automation in place of repetitive manual work.",
    screenshot: {
      image: insight,
      alt: "Insight pipeline overview with business, email and qualification totals above a table of scored sample leads.",
      caption: "Real app, sample business and email.",
      clip: { src: "/clips/insight.mp4", action: "Watch it find and write" },
    },
    technologies: ["Gemini", "Python", "FastAPI", "Next.js", "SQLite"],
    github: "https://github.com/realalihassan1/lead-insight",
    more: { text: "How it works", href: "#insight-in-detail" },
  },
  {
    slug: "cuibex-crm",
    stage: "left",
    name: "CUIBEX CRM",
    category: "Outreach automation",
    summary: "Built for CUIBEX, whose team sent the same generic cold email to every lead. It now finds design, architecture and pool firms and writes to each one intelligently.",
    screenshot: {
      image: cuibex,
      alt: "CUIBEX CRM business discovery page: a map of Austin with coloured pins beside a list of sample architecture, floor design and swimming pool firms.",
      caption: "Shared CRM interface in CUIBEX colours, sample data.",
      clip: { src: "/clips/cuibex-crm.mp4", action: "Watch it find and write" },
    },
    technologies: ["LLM integrations", "Python", "FastAPI", "MongoDB", "Next.js"],
  },
  {
    slug: "alaya-eye-care",
    stage: "right",
    room: "paper",
    name: "Alaya Eye Care",
    category: "Healthcare",
    summary: "Eye reports used to be made by hand. Now the clinic fills in one form and the report builds itself.",
    screenshot: {
      image: alaya,
      alt: "Alaya Eye Care examination report form with sample patient details and a table of findings for the left and right eye.",
      caption: "Real app, sample patient.",
      clip: { src: "/clips/alaya-eye-care.mp4", action: "Watch a report form" },
    },
    technologies: ["Next.js", "React", "JavaScript"],
    demo: "https://alaya-eye-care.vercel.app",
  },
  {
    slug: "momentum-international",
    stage: "theatre",
    name: "Momentum International",
    category: "Document AI",
    summary: "Turns paper records, even handwritten ones, into structured digital data.",
    screenshot: {
      image: momentum,
      alt: "Two promotional slides for Momentum International. One shows paper documents turning into digital data, the other a completed form with its fields extracted into data cards.",
      caption: "Promotional slides, not app screens.",
    },
    technologies: ["ONEXA Intelligence", "Python", "FastAPI", "Next.js", "SQLite"],
  },
  {
    slug: "mediguide-ai",
    stage: "left",
    room: "rose",
    name: "MediGuide AI",
    category: "Medical guidance",
    summary: "Explains symptoms in plain words, with next steps, warning signs and questions for a doctor.",
    screenshot: {
      image: mediguide,
      alt: "MediGuide AI results in dark red and pink: a low urgency level, recommended next steps and questions to ask a doctor, with a reminder that it is educational only.",
      caption: "Real app in a rose theme, sample patient and reply.",
      clip: { src: "/clips/mediguide-ai.mp4", action: "Watch the guidance" },
    },
    technologies: ["Python", "Streamlit", "LangChain", "OpenAI"],
    github: "https://github.com/realalihassan1/mediguide-ai",
    demo: "https://mediguide-ai-byah.streamlit.app/",
    note: "Educational prototype, not medical advice.",
  },
  {
    slug: "finwise-ai",
    stage: "right",
    room: "green",
    name: "FinWise AI",
    category: "Financial AI",
    summary: "Works through a monthly budget, then turns the numbers into priorities and a plan.",
    screenshot: {
      image: finwise,
      alt: "FinWise AI dashboard with the heading Know where your money should go next above a monthly budget form with sample amounts.",
      caption: "Real app, sample budget and reply.",
      clip: { src: "/clips/finwise-ai.mp4", action: "Watch the numbers" },
    },
    technologies: ["Python", "Streamlit", "LangChain", "OpenAI"],
    github: "https://github.com/realalihassan1/FinWise-AI-ah",
    demo: "https://finwise-ai-byah.streamlit.app/",
    note: "Educational prototype, not financial advice.",
  },
  {
    slug: "onegpt",
    stage: "left",
    name: "ONEGPT",
    category: "Conversational AI",
    summary: "A professional chat assistant for questions, plans and writing.",
    screenshot: {
      image: onegpt,
      alt: "OneGPT chat screen with a New Chat button, recent chats and the prompt How can I help you.",
      caption: "Real app, sample replies.",
      clip: { src: "/clips/onegpt.mp4", action: "Watch a chat" },
    },
    technologies: ["Python", "Streamlit", "OpenAI"],
    github: "https://github.com/realalihassan1/ONEGPT-AI",
    demo: "https://onegpt-ai-byah.streamlit.app/",
  },
];
