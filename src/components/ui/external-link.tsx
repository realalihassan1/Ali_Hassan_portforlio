import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; label?: string };

/** Opens in a new tab. `label` gives screen readers context when the visible text is short. */
export function ExternalLink({ href, children, label }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex min-h-11 items-center gap-1.5 text-strong transition-colors hover:text-accent"
    >
      {children}
      {label && <span className="sr-only"> {label}</span>}
      <span className="sr-only"> (opens in a new tab)</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
