import Link from "next/link";
import { Highlight } from "@/components/ui/section";
import { projects } from "@/data/projects";
import { Archive } from "./archive";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="border-t border-line pt-24 md:pt-36">
      <div className="shell grid gap-10 pb-16 lg:grid-cols-[1fr_auto] lg:items-end">
        <h2 id="projects-title" className="reveal-title max-w-[18ch] text-title leading-[1.02]">
          Eight projects, <Highlight>one archive</Highlight>
        </h2>
        <Link
          href="#experience"
          className="inline-flex min-h-11 items-center text-muted underline decoration-line underline-offset-8 transition-colors hover:text-strong"
        >
          Skip to experience
        </Link>
      </div>
      <Archive projects={projects} />
    </section>
  );
}
