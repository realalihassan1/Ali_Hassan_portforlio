import type { ReactNode } from "react";
import type { SectionId } from "@/data/profile";

type Props = { id: SectionId; title: ReactNode; children: ReactNode };

export function Section({ id, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-24 md:py-36">
      <div className="shell">
        <h2 id={`${id}-title`} className="reveal-title max-w-[18ch] text-title leading-[1.02]">
          {title}
        </h2>
        <div className="mt-12 md:mt-20">{children}</div>
      </div>
    </section>
  );
}

export function Highlight({ children }: { children: ReactNode }) {
  return <span className="highlight text-accent">{children}</span>;
}
