import Link from "next/link";
import { projects } from "@/data/projects";
import { Archive } from "./archive";
import { InsightDetail } from "./insight";
import { NeuralLesson } from "./neural/lesson";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="pt-24 md:pt-40">
      <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-10">
        <h2 id="projects-title" className="reveal-title text-[clamp(3.5rem,13vw,13rem)] leading-[0.85]">Projects</h2>
        <Link href="#experience" className="inline-flex min-h-11 items-center text-strong underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent">
          Skip to experience
        </Link>
      </div>
      <Archive projects={projects} below={{ visionary: <NeuralLesson />, insight: <InsightDetail /> }} />
    </section>
  );
}
