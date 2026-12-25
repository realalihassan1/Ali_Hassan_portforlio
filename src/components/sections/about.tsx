import { Section } from "@/components/ui/section";

export function About() {
  return (
    <Section id="about" paper title="I turn real-world problems into practical software.">
      <div className="reveal grid gap-6 text-lead text-strong lg:ml-[41.6%]">
        <p className="max-w-[44ch]">
          As co-founder of ONEXA, I build AI-powered applications, intelligent agents and automated workflows that reduce
          manual effort and improve how businesses operate.
        </p>
      </div>
    </Section>
  );
}
