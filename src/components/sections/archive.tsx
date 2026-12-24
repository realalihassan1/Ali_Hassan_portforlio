"use client";

import { MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "@/components/ui/external-link";
import type { Project } from "@/data/projects";
import { transitions } from "@/lib/motion";
import { useArchivePosition } from "@/lib/use-archive-position";
import { useReducedMotion, useWebGL } from "@/three/core/capabilities";
import { SceneBoundary } from "@/three/core/scene-boundary";

const ArchiveScene = dynamic(() => import("@/three/archive/archive-scene"), { ssr: false });

/**
 * One layout for everyone. The text and screenshots are ordinary HTML; when WebGL
 * is available, the 3D hall draws each screenshot in the same place.
 */
export function Archive({ projects }: { projects: Project[] }) {
  const list = useRef<HTMLOListElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const { position, index: active } = useArchivePosition(list);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);
  const [live, setLive] = useState(false);
  const webgl = useWebGL();
  const still = useReducedMotion();
  const [stations] = useState(() =>
    projects.map(({ slug, screenshot }) => ({
      slug,
      aspect: screenshot && screenshot.image.width / screenshot.image.height,
    })),
  );

  // Each recording plays once, silently, the first time its project settles. The button replays it.
  useEffect(() => {
    const clip = clips.current[active];
    if (still || !clip || clip.dataset.seen) return;
    const timer = setTimeout(() => {
      const { top, bottom } = clip.getBoundingClientRect();
      if (top > window.innerHeight || bottom < 0) return;
      clip.dataset.seen = "true";
      void clip.play().catch(() => {});
    }, 700);
    return () => {
      clearTimeout(timer);
      clip.pause();
    };
  }, [active, still]);

  const replay = (index: number) => {
    const clip = clips.current[index];
    if (!clip) return;
    clip.dataset.seen = "true";
    clip.currentTime = 0;
    void clip.play().catch(() => {});
  };

  return (
    <div data-live={live} className="relative overflow-x-clip">
      {/* The absolute layer keeps the sticky hall inside the archive, so it never covers the next section. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-lvh overflow-hidden lg:h-svh">
          {webgl && !still && (
            <SceneBoundary>
              <ArchiveScene stations={stations} positionRef={position} imagesRef={images} clipsRef={clips} onReadyChange={setLive} />
            </SceneBoundary>
          )}
          <div className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-bg to-transparent" />
        </div>
      </div>

      {/* Starts one screen down, so the index appears only once the first project is in place. */}
      <div className="pointer-events-none absolute inset-x-0 top-[100svh] bottom-0 z-10 hidden motion-safe:xl:block squat:hidden!">
        <nav aria-label="Projects" className="pointer-events-auto sticky top-[calc(100svh-4rem)] mx-auto w-fit">
          <MotionConfig reducedMotion="user">
            <ul className="flex gap-1">
              {projects.map((project, index) => (
                <li key={project.slug}>
                  <Link
                    href={`#${project.slug}`}
                    aria-current={index === active ? "true" : undefined}
                    title={project.name}
                    className="group relative grid size-11 place-items-center"
                  >
                    <span aria-hidden="true" className="h-0.5 w-6 bg-muted/60 transition-colors group-hover:bg-strong" />
                    <span className="sr-only">{project.name}</span>
                    {index === active && (
                      <motion.span
                        layoutId="archive-indicator"
                        transition={transitions.indicator}
                        className="absolute inset-x-1.5 top-[calc(50%-1.5px)] h-[3px] bg-accent"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </MotionConfig>
        </nav>
      </div>

      <ol ref={list} className="relative isolate">
        {projects.map((project, index) => (
          <li key={project.slug} id={project.slug} className="-scroll-mt-16 motion-safe:lg:h-[180svh]">
            <article
              aria-labelledby={`${project.slug}-name`}
              className="shell grid grid-cols-1 motion-safe:lg:sticky motion-safe:lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-20 squat:pt-20 squat:pb-4"
            >
              <figure className={`grid h-[62svh] content-center short:h-svh short:pt-14 lg:row-start-1 lg:h-auto lg:col-span-8 ${index % 2 ? "" : "lg:col-start-5"}`}>
                {project.screenshot && (
                  <div className="relative short:mx-auto short:w-fit">
                  <Image
                    ref={(element) => {
                      images.current[index] = element;
                    }}
                    src={project.screenshot.image}
                    alt={project.screenshot.alt}
                    quality={90}
                    sizes="(min-width: 64rem) 75vw, 100vw"
                    className="archive-screen h-auto w-full short:mx-auto short:max-h-[74svh] short:w-auto"
                  />
                  {project.screenshot.clip && (
                    <video
                      ref={(element) => {
                        clips.current[index] = element;
                      }}
                      src={project.screenshot.clip.src}
                      muted
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      tabIndex={-1}
                      onPlaying={(event) => event.currentTarget.toggleAttribute("data-playing", true)}
                      onEnded={(event) => event.currentTarget.toggleAttribute("data-playing", false)}
                      className="absolute inset-0 size-full opacity-0 transition-opacity duration-300 data-[playing]:opacity-100"
                    />
                  )}
                  </div>
                )}
              </figure>
              <div
                className={`relative -mx-5 bg-linear-to-b from-transparent via-bg/90 via-[6rem] to-bg/90 px-5 pt-16 pb-24 lg:row-start-1 lg:mx-0 lg:bg-none lg:p-0 lg:col-span-4 lg:before:absolute lg:before:-inset-x-1 lg:before:-inset-y-8 lg:before:-z-10 lg:before:rounded-3xl lg:before:bg-bg/85 lg:before:blur-lg ${index % 2 ? "lg:col-start-9" : "lg:col-start-1"}`}
              >
                <ProjectInfo project={project} onPlay={() => replay(index)} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProjectInfo({ project, onPlay }: { project: Project; onPlay: () => void }) {
  const { name, category, summary, problem, approach, technologies, contribution, credit, demo, github, note, more, screenshot } = project;
  const details = [
    ["Problem", problem],
    ["Approach", approach],
    ["Contribution", contribution],
    ["Built with", technologies.join(", ")],
  ].filter(([, text]) => text);

  return (
    <>
      <h3 id={`${project.slug}-name`} className="reveal wrap-anywhere text-4xl leading-[1.05] xl:text-5xl squat:text-4xl">{name}</h3>
      <p className="mt-2 text-sm text-muted">{category}</p>
      <p className="reveal mt-5 max-w-[60ch] text-strong squat:mt-3">{summary}</p>
      {details.length > 0 && (
        <dl className="mt-5 grid max-w-[60ch] gap-3 text-sm leading-relaxed squat:mt-3 squat:gap-2 squat:leading-normal">
          {details.map(([term, text]) => (
            <div key={term} className="reveal">
              <dt className="text-muted">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {(demo || github || credit || more || screenshot?.clip) && (
        <div className="mt-3 flex flex-wrap gap-x-6">
          {screenshot?.clip && (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-strong transition-colors hover:text-accent noscript:hidden"
            >
              <Play aria-hidden="true" className="size-4 text-accent" />
              {screenshot.clip.action}
            </button>
          )}
          {more && (
            <Link href={more.href} className="inline-flex min-h-11 items-center text-strong underline decoration-line underline-offset-8 transition-colors hover:text-accent">
              {more.text}<span className="sr-only"> for {name}</span>
            </Link>
          )}
          {demo && <ExternalLink href={demo} label={`for ${name}`}>Live demo</ExternalLink>}
          {github && <ExternalLink href={github} label={`for ${name}`}>GitHub</ExternalLink>}
          {credit && <ExternalLink href={credit.href}><span className="text-sm">{credit.text}</span></ExternalLink>}
        </div>
      )}
      {(note || screenshot?.caption) && (
        <p className="mt-2 max-w-[60ch] text-sm text-muted">
          {[note, screenshot?.caption].filter(Boolean).join(" ")}
        </p>
      )}
    </>
  );
}
