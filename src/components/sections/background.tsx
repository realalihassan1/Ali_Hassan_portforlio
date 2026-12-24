import { Highlight, Section } from "@/components/ui/section";
import { education, experience, expertise } from "@/data/background";

export function Experience() {
  return (
    <Section id="experience" title={<>Where I <Highlight>build</Highlight></>}>
      <ol className="timeline relative ml-1 border-l border-line">
        {experience.map((role) => (
          <li key={role.organisation} className="reveal relative pb-14 pl-8 last:pb-0 md:pl-14">
            <span aria-hidden="true" className="absolute -left-[5px] top-3 size-2.5 rounded-full bg-accent" />
            <h3 className="text-3xl md:text-4xl">{role.organisation}</h3>
            <p className="mt-1 text-lead">{role.title}</p>
            {role.period && <p className="mt-1 text-sm text-muted">{role.period}</p>}
            {role.duties && (
              <ul className="mt-4 max-w-[60ch] list-disc space-y-1 pl-5 text-muted">
                {role.duties.map((duty) => <li key={duty}>{duty}</li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Expertise() {
  return (
    <Section id="expertise" title={<>Tools I have <Highlight>shipped code</Highlight> with</>}>
      <dl className="border-b border-line">
        {expertise.map(({ area, skills }) => (
          <div key={area} className="reveal grid gap-2 border-t border-line py-6 md:grid-cols-[1fr_2.4fr] md:gap-10">
            <dt className="text-muted">{area}</dt>
            <dd className="text-xl leading-snug tracking-tight text-strong md:text-2xl">{skills.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" title="Education and certification">
      <ul className="grid gap-10 md:grid-cols-2 md:gap-16">
        {education.map(({ title, place, period }) => (
          <li key={title} className="reveal">
            <h3 className="text-3xl leading-tight">{title}</h3>
            <p className="mt-3">{place}</p>
            {period && <p className="text-muted">{period}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
