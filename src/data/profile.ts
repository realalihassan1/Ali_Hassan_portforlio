export const profile = {
  name: "Ali Hassan",
  role: "AI Engineer | Full-Stack Developer",
  headline: "Building Intelligent Systems. Engineering Real-World Solutions.",
  summary:
    "Computer science undergraduate building AI-powered applications, automation workflows and scalable software.",
  email: "itsalihassan20@gmail.com",
  linkedin: "https://linkedin.com/in/realalihassan/",
  github: "https://github.com/realalihassan1",
} as const;

export const sections = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "expertise", label: "Expertise" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];
