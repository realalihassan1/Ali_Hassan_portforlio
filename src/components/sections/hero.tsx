import { ButtonLink } from "@/components/ui/button-link";
import { ExternalLink } from "@/components/ui/external-link";
import { profile } from "@/data/profile";

/** Typographic base. Phase 3 adds the portrait and the 3D layer behind and in front of the name. */
export function Hero() {
  // The word joiner stops "Real-World" breaking at its hyphen.
  const [lead, close] = profile.headline.replace("-", "-\u2060").split(". ");
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden pb-10 pt-24 md:pb-14"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_72%_28%,#16233b_0%,transparent_70%),linear-gradient(to_bottom,transparent_60%,#05070d)]"
      />
      <div className="shell">
        <p className="text-lead text-body">{profile.role}</p>
        <h1 id="hero-title" className="-ml-[0.05em] mt-3 text-[22vw] uppercase sm:text-display leading-[0.84] tracking-[-0.06em]">
          Ali <br className="sm:hidden" />
          Hassan<span aria-hidden="true" className="text-accent">.</span>
        </h1>
        <div className="mt-10 grid gap-8 border-t border-line pt-8 lg:grid-cols-[1.2fr_1fr_auto] lg:items-start lg:gap-14">
          <p className="max-w-[27ch] text-2xl leading-snug tracking-tight text-strong md:text-3xl">
            {lead}. <span className="block text-muted">{close}</span>
          </p>
          <p className="max-w-[46ch]">{profile.summary}</p>
          <div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="#projects">View Projects</ButtonLink>
              <ButtonLink href="#contact" variant="secondary">Contact Me</ButtonLink>
            </div>
            <div className="mt-3 flex gap-6">
              <ExternalLink href={profile.github}>GitHub</ExternalLink>
              <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
