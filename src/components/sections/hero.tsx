import { HeroBackdrop } from "@/components/sections/hero-backdrop";
import { HeroPortrait } from "@/components/sections/hero-portrait";
import { ButtonLink } from "@/components/ui/button-link";
import { ExternalLink } from "@/components/ui/external-link";
import { profile } from "@/data/profile";

/** Layer order: 3D hall, name, portrait, then the text and actions. */
export function Hero() {
  // The word joiner stops "Real-World" breaking at its hyphen.
  const [lead, close] = profile.headline.replace("-", "-\u2060").split(". ");
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-22 lg:justify-end"
    >
      <HeroBackdrop />
      <div className="shell">
        <p className="hero-rise text-lead text-body">{profile.role}</p>
        <h1
          id="hero-title"
          className="hero-drift -ml-[0.05em] mt-2 text-[23.5vw] uppercase leading-[0.84] tracking-[-0.06em] lg:text-[min(13.5vw,30svh,15.5rem)]"
        >
          <span className="hero-line"><span>Ali </span></span>
          <span className="hero-line [--delay:90ms]"><span>Hassan</span></span>
        </h1>
      </div>
      <HeroPortrait />
      <div className="shell relative -mt-11 pb-10 lg:mt-10 lg:pb-14">
        <div className="hero-rise flex flex-col [--delay:260ms] lg:max-w-[46%]">
          <p className="text-[1.375rem] leading-snug tracking-tight text-strong md:text-3xl">
            {lead}. <span className="block text-muted">{close}</span>
          </p>
          <p className="mt-4 max-w-[46ch] max-lg:order-last">{profile.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="#projects">View Projects</ButtonLink>
              <ButtonLink href="#contact" variant="secondary">Contact Me</ButtonLink>
            </div>
            <div className="flex gap-6">
              <ExternalLink href={profile.github}>GitHub</ExternalLink>
              <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
