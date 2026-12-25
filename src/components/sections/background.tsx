import { Section } from "@/components/ui/section";
import { education, experience, expertise } from "@/data/background";

export function Experience() {
  return (
    <Section id="experience" paper title="Experience">
      <ol className="border-t-2 border-strong">
        {experience.map(({ organisation, title, period, summary }) => (
          <li key={organisation} className="reveal grid gap-x-10 gap-y-4 border-b border-line py-8 md:py-12 lg:grid-cols-12">
            <h3 className="text-5xl leading-none md:text-6xl lg:col-span-5">{organisation}</h3>
            <div className="lg:col-span-3">
              <p className="font-semibold text-strong">{title}</p>
              <p className="text-accent">{period}</p>
            </div>
            <p className="max-w-[42ch] text-lg leading-snug text-strong lg:col-span-4">{summary}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Expertise() {
  return (
    <Section id="expertise" aside title="Expertise">
      <dl>
        {expertise.map(({ area, skills }) => (
          <div key={area} className="reveal border-t border-line py-6 last:pb-0 md:py-8">
            <dt className="text-accent">{area}</dt>
            <dd className="mt-1 text-2xl leading-tight font-medium tracking-tight text-strong md:text-4xl">{skills.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" aside title="Education">
      <div className="reveal border-t border-line pt-6 md:pt-8">
        <h3 className="text-2xl leading-tight font-medium md:text-4xl">{education.title}</h3>
        <p className="mt-2">{education.place}, {education.period}</p>
      </div>
    </Section>
  );
}
