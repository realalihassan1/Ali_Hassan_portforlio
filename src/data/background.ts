export type Role = {
  organisation: string;
  title: string;
  /** Add once Ali has confirmed the dates. */
  period?: string;
  /** Add once Ali has confirmed the responsibilities. */
  duties?: string[];
};

export const experience: Role[] = [
  { organisation: "ONEXA", title: "Co-founder / AI Engineer", period: "October 2026 to present" },
  { organisation: "CUIBEX", title: "AI Engineer", period: "September to October 2026" },
];

/** Only skills found in Ali's public code. Others are added once confirmed. */
export const expertise = [
  { area: "AI & data", skills: ["Python", "NumPy", "Pandas", "Matplotlib", "OpenCV"] },
  { area: "Generative AI", skills: ["OpenAI", "Gemini", "LangChain", "RAG", "FAISS"] },
  { area: "Backend", skills: ["FastAPI", "REST APIs", "JWT authentication"] },
  { area: "Frontend", skills: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS"] },
  { area: "Voice & automation", skills: ["LiveKit", "API integrations", "Email workflows"] },
  { area: "Databases & tools", skills: ["PostgreSQL", "SQLite", "Git", "GitHub"] },
] as const;

export const education = [
  { title: "BS Computer Science", place: "Bahria University, Lahore Campus", period: "2024–2028" },
  { title: "Artificial Intelligence training", place: "NAVTTC", period: undefined },
] as const;
