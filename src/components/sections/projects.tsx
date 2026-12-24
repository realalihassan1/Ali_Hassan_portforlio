import { ExternalLink } from "@/components/ui/external-link";
import { Highlight, Section } from "@/components/ui/section";
import { projects } from "@/data/projects";

/** Readable project index. It stays as the no-WebGL version once the 3D archive is added. */
export function Projects() {
  return (
    <Section id="projects" title={<>Eight projects, <Highlight>one archive</Highlight></>}>
      <ol className="border-b border-line">
        {projects.map((project, index) => (
          <li
            key={project.slug}
            className="reveal grid gap-x-10 gap-y-4 border-t border-line py-8 md:grid-cols-[3rem_1fr_1.2fr] md:py-12"
          >
            <span aria-hidden="true" className="font-mono text-sm text-muted md:pt-2">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-3xl leading-tight md:text-4xl">{project.name}</h3>
              <p className="mt-2 text-sm text-muted">{project.category}</p>
            </div>
            <div>
              <p className="max-w-[60ch]">{project.summary}</p>
              {project.technologies.length > 0 && (
                <p className="mt-4 text-sm text-muted">{project.technologies.join(", ")}</p>
              )}
              {project.contribution && <p className="mt-4">{project.contribution}</p>}
              {(project.demo || project.github) && (
                <div className="mt-3 flex flex-wrap gap-x-6">
                  {project.demo && (
                    <ExternalLink href={project.demo} label={`for ${project.name}`}>Live demo</ExternalLink>
                  )}
                  {project.github && (
                    <ExternalLink href={project.github} label={`for ${project.name}`}>GitHub</ExternalLink>
                  )}
                </div>
              )}
              {project.note && <p className="mt-2 max-w-[60ch] text-sm text-muted">{project.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
