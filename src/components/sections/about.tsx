import { Highlight, Section } from "@/components/ui/section";

export function About() {
  return (
    <Section id="about" title={<>AI that earns its place in <Highlight>real work</Highlight></>}>
      <div className="reveal grid gap-8 text-lead md:grid-cols-2 md:gap-16">
        <p className="max-w-[52ch]">
          I study computer science at Bahria University in Lahore and build AI applications end to end:
          the model calls, the API behind them and the interface people use.
        </p>
        <p className="max-w-[52ch] text-muted">
          Most of my work sits between language models and full-stack development, from voice assistants
          and lead qualification to face recognition. I keep calculations in code, use models for
          judgement, and leave a person in charge of anything that matters.
        </p>
      </div>
    </Section>
  );
}
