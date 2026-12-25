export type Role = { organisation: string; title: string; period: string; summary: string };

export const experience: Role[] = [
  {
    organisation: "ONEXA",
    title: "Co-founder, AI Engineer",
    period: "October 2026 to present",
    summary: "Turning repetitive business processes into intelligent, automated systems.",
  },
  {
    organisation: "CUIBEX",
    title: "AI Engineer",
    period: "September to October 2026",
    summary: "Replaced generic cold emails with software that finds leads and automates personal outreach.",
  },
  {
    organisation: "NAVTTC",
    title: "Artificial Intelligence Training",
    period: "July to September 2026",
    summary: "Three months of structured, practical training in AI and its use in real-world software.",
  },
];

/** Skills found in Ali's public code or confirmed by Ali. */
export const expertise = [
  { area: "Generative AI", skills: ["OpenAI", "Gemini", "LangChain", "RAG", "FAISS"] },
  { area: "Data and vision", skills: ["Python", "OpenCV", "NumPy", "Pandas"] },
  { area: "Automation", skills: ["LiveKit", "API integrations", "Email workflows"] },
  { area: "Systems", skills: ["FastAPI", "PostgreSQL", "MongoDB", "SQLite"] },
  { area: "Interfaces", skills: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
] as const;

export const education = { title: "BS Computer Science", place: "Bahria University, Lahore", period: "2024 to 2028" } as const;
