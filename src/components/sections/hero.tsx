import type { CSSProperties } from "react";
import { HeroBackdrop } from "@/components/sections/hero-backdrop";
import { HeroPortrait } from "@/components/sections/hero-portrait";
import { ButtonLink } from "@/components/ui/button-link";
import { ExternalLink } from "@/components/ui/external-link";
import { profile } from "@/data/profile";

/** A word joiner stops "Real-World" breaking at the hyphen. */
const keep = (text: string) => text.replace("-", "-\u2060");

/** One word of the name. Each letter forms from an upper and a lower half. */
function NameLine({ word, start }: { word: string; start: number }) {
  return (
    <span className="hero-line block whitespace-nowrap">
      {[...word].map((letter, index) => (
        <span key={index} className="hero-letter" style={{ "--letter": start + index } as CSSProperties}>
          <span>{letter}</span>
          <span>{letter}</span>
        </span>
      ))}
    </span>
  );
}

/** The name and text keep to the space the window leaves free: beside it, or above and below it. */
export function Hero() {
  const [first, last] = profile.name.split(" ");
  const [lead, close] = keep(profile.headline).split(". ");
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-22 beside:justify-center hero-room beside:pt-18 short:pt-18 [@media(max-height:42rem)_and_(orientation:portrait)]:pt-18"
    >
      <HeroBackdrop />
      <div className="shell">
        <p className="hero-rise w-fit text-[clamp(1rem,4.8vw,1.125rem)] font-medium text-accent md:text-lead">{keep(profile.role)}</p>
        <h1
          id="hero-title"
          className="hero-drift -ml-[0.05em] mt-2 w-fit text-[min(23.5vw,10.5svh)] uppercase leading-[0.84] tracking-[-0.06em] md:text-[min(23.5vw,12svh)] beside:text-[min(calc(var(--room)/3.9),30svh)] short:text-[min(13vw,24svh)]"
        >
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden="true">
            <NameLine word={first} start={0} />
            <NameLine word={last} start={first.length} />
          </span>
        </h1>
      </div>
      <HeroPortrait />
      <div className="shell relative mt-2 pb-8 beside:mt-10 beside:pb-0 squat:mt-6 short:mt-3 short:pb-4">
        <div className="hero-rise flex flex-col [--delay:260ms] beside:max-w-(--room) short:max-w-[56%]">
          <p className="text-[clamp(1.125rem,5.6vw,1.375rem)] leading-tight font-medium tracking-tight text-strong md:text-3xl short:text-lg">
            {lead}. <span className="block">{close}</span>
          </p>
          <div className="mt-5 flex flex-wrap beside:mt-7 items-center gap-x-6 gap-y-3 short:mt-2 short:gap-y-0">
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
