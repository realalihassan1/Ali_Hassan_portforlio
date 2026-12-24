import { HeroBackdrop } from "@/components/sections/hero-backdrop";
import { HeroPortrait } from "@/components/sections/hero-portrait";
import { ButtonLink } from "@/components/ui/button-link";
import { ExternalLink } from "@/components/ui/external-link";
import { profile } from "@/data/profile";

/** A word joiner stops "Real-World" and "Full-Stack" breaking at the hyphen. */
const keep = (text: string) => text.replace("-", "-\u2060");

/** Layer order: 3D hall, name, portrait, then the text and actions. */
export function Hero() {
  const [lead, close] = keep(profile.headline).split(". ");
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-22 lg:justify-end squat:pt-18 short:pt-18"
    >
      <HeroBackdrop />
      <div className="shell">
        <p className="hero-rise text-[clamp(1rem,4.8vw,1.125rem)] text-body md:text-lead">{keep(profile.role)}</p>
        <h1
          id="hero-title"
          className="hero-drift -ml-[0.05em] mt-2 text-[23.5vw] uppercase leading-[0.84] tracking-[-0.06em] lg:text-[min(13.5vw,30svh,15.5rem)] squat:text-[min(13.5vw,25svh)] short:text-[min(13vw,24svh)]"
        >
          <span className="hero-line"><span>Ali </span></span>
          <span className="hero-line [--delay:90ms]"><span>Hassan</span></span>
        </h1>
      </div>
      <HeroPortrait />
      <div className="shell relative -mt-11 pb-10 lg:mt-10 lg:pb-14 squat:mt-5 squat:pb-6 short:mt-3 short:pb-4">
        <div className="hero-rise flex flex-col [--delay:260ms] lg:max-w-[46%] short:max-w-[56%]">
          <p className="text-[clamp(1.125rem,5.6vw,1.375rem)] leading-snug tracking-tight text-strong md:text-3xl short:text-lg">
            {lead}. <span className="block text-muted">{close}</span>
          </p>
          <p className="mt-4 max-w-[46ch] max-lg:order-last short:hidden">{profile.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 short:mt-2 short:gap-y-0">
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
