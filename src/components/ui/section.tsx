import type { ReactNode } from "react";
import type { SectionId } from "@/data/profile";

type Props = {
  id: SectionId;
  title: ReactNode;
  children: ReactNode;
  /** A cream sheet instead of navy. */
  paper?: boolean;
  /** Title in a narrow column beside the content, instead of above it. */
  aside?: boolean;
};

export function Section({ id, title, children, paper, aside }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-24 md:py-40 ${paper ? "paper" : ""}`}>
      <div className={`shell ${aside ? "grid gap-12 lg:grid-cols-12 lg:gap-10" : ""}`}>
        <h2
          id={`${id}-title`}
          className={`reveal-title leading-[0.95] ${aside ? "text-4xl md:text-5xl lg:col-span-4" : "max-w-[15ch] text-title"}`}
        >
          {title}
        </h2>
        <div className={aside ? "lg:col-span-8" : "mt-14 md:mt-24"}>{children}</div>
      </div>
    </section>
  );
}
