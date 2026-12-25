"use client";

import { MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ExternalLink } from "@/components/ui/external-link";
import type { Project } from "@/data/projects";
import { transitions } from "@/lib/motion";
import { useArchivePosition } from "@/lib/use-archive-position";
import { useCoversScreen } from "@/lib/use-covers-screen";
import { useReducedMotion, useWebGL } from "@/three/core/capabilities";
import { SceneBoundary } from "@/three/core/scene-boundary";

const ArchiveScene = dynamic(() => import("@/three/archive/archive-scene"), { ssr: false });

const ROOM = { paper: "paper", green: "room-green", rose: "room-rose" };
const roomClass = ({ room }: Project) => (room ? ROOM[room] : "");

/** Where the picture and the words stand. The 3D hall places its screens to match (see LAYOUT in archive-scene.tsx). */
const FIGURE = {
  theatre: "lg:col-span-12",
  right: "lg:col-span-7 lg:col-start-6",
  left: "lg:col-span-7 lg:col-start-1",
};
const INFO = {
  theatre: "lg:col-span-12 lg:row-start-2 lg:grid lg:grid-cols-12 lg:gap-x-10",
  right: "lg:col-span-4 lg:col-start-1 lg:row-start-1",
  left: "lg:col-span-4 lg:col-start-9 lg:row-start-1",
};

/**
 * One layout for everyone. The text and screenshots are ordinary HTML; when WebGL
 * is available, the 3D hall draws each screenshot in the same place.
 */
export function Archive({ projects, below = {} }: {
  projects: Project[];
  /** Extra content under a project, by slug. It covers the hall while it is on screen. */
  below?: Record<string, ReactNode>;
}) {
  const list = useRef<HTMLOListElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const { position, index: active } = useArchivePosition(list);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState(-1);
  const [live, setLive] = useState(false);
  const covered = useCoversScreen(list, "[data-covers]");
  const webgl = useWebGL();
  const still = useReducedMotion();
  const [stations] = useState(() =>
    projects.map(({ slug, stage, room, screenshot }) => ({
      slug,
      stage,
      room,
      aspect: screenshot && screenshot.image.width / screenshot.image.height,
    })),
  );

  // Fetch the current recording and the next one ahead of time, so they start without waiting for the network.
  useEffect(() => {
    if (!list.current || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        for (const index of [active, active + 1]) {
          images.current[index]?.setAttribute("loading", "eager");
          clips.current[index]?.setAttribute("preload", "auto");
        }
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [active]);

  // Each recording plays once, silently, as its project arrives. The button pauses or replays it.
  useEffect(() => {
    const clip = clips.current[active];
    if (!clip) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        clearTimeout(timer);
        if (!isIntersecting) return clip.pause();
        if (still || clip.dataset.seen) return;
        timer = setTimeout(() => {
          clip.dataset.seen = "true";
          void clip.play().catch(() => {});
        }, 200);
      },
      { threshold: 0.4 },
    );
    observer.observe(clip);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      clip.pause();
    };
  }, [active, still]);

  const toggle = (index: number) => {
    const clip = clips.current[index];
    if (!clip) return;
    clip.dataset.seen = "true";
    if (!clip.paused) return clip.pause();
    void clip.play().catch(() => {});
  };

  return (
    <div data-live={live} className={`relative overflow-x-clip ${live ? roomClass(projects[active]) : ""}`}>
      {/* The absolute layer keeps the sticky hall inside the archive, so it never covers the next section. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-lvh overflow-hidden lg:h-svh">
          {webgl && !still && (
            <SceneBoundary>
              <ArchiveScene stations={stations} positionRef={position} imagesRef={images} clipsRef={clips} paused={covered} onReadyChange={setLive} />
            </SceneBoundary>
          )}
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
                    <span aria-hidden="true" className="h-0.5 w-6 bg-muted transition-colors group-hover:bg-strong" />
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

      <ol ref={list} className="relative">
        {projects.map((project, index) => (
          <li key={project.slug} id={project.slug} className="-scroll-mt-16">
            <div className={`project-stage motion-safe:lg:h-[180svh] ${live ? "" : roomClass(project)}`}>
            <article
              aria-labelledby={`${project.slug}-name`}
              className={`shell isolate grid grid-cols-1 motion-safe:lg:sticky motion-safe:lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:gap-x-10 ${project.stage === "theatre" ? "lg:grid-rows-[1fr_auto] lg:gap-y-8 lg:pt-20 lg:pb-18 squat:pb-6" : "lg:items-center lg:py-20 squat:pt-20 squat:pb-4"}`}
            >
              <figure className={`grid h-[62svh] content-center short:h-svh short:pt-14 lg:row-start-1 lg:h-auto ${FIGURE[project.stage]}`}>
                {project.screenshot && (
                  <div className={`relative short:mx-auto short:w-fit ${project.stage === "theatre" ? "lg:mx-auto lg:w-fit" : ""}`}>
                  <Image
                    ref={(element) => {
                      images.current[index] = element;
                    }}
                    src={project.screenshot.image}
                    alt={project.screenshot.alt}
                    quality={90}
                    sizes="(min-width: 64rem) 75vw, 100vw"
                    className={`archive-screen h-auto w-full ${project.stage === "theatre" ? "lg:mx-auto lg:max-h-[56svh] lg:w-auto" : ""} short:mx-auto short:max-h-[74svh] short:w-auto`}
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
                      onPlaying={(event) => {
                        event.currentTarget.toggleAttribute("data-playing", true);
                        setPlaying(index);
                      }}
                      onTimeUpdate={({ currentTarget: clip }) => {
                        const rate = clip.currentTime < (project.screenshot?.clip?.quickUntil ?? 0) ? 2 : 1;
                        if (clip.playbackRate !== rate) clip.playbackRate = rate;
                      }}
                      onPause={() => setPlaying(-1)}
                      onEnded={(event) => event.currentTarget.toggleAttribute("data-playing", false)}
                      className="absolute inset-0 size-full opacity-0 transition-opacity duration-300 data-[playing]:opacity-100"
                    />
                  )}
                  </div>
                )}
              </figure>
              <div className={`${project.stage === "theatre" ? "theatre-text" : ""} relative -mx-5 bg-linear-to-b from-transparent via-bg/90 via-[6rem] to-bg px-5 pt-16 pb-24 lg:mx-0 lg:bg-none lg:p-0 ${INFO[project.stage]}`}>
                <ProjectInfo project={project} playing={playing === index} onToggle={() => toggle(index)} />
              </div>
            </article>
            </div>
            {below[project.slug] && <div data-covers className="relative z-20">{below[project.slug]}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProjectInfo({ project, playing, onToggle }: { project: Project; playing: boolean; onToggle: () => void }) {
  const { slug, stage, name, category, summary, technologies, credit, demo, github, note, more, screenshot } = project;
  const theatre = stage === "theatre";
  const small = [note, screenshot?.caption].filter(Boolean).join(" ");

  return (
    <>
      <div className={theatre ? "lg:col-span-6" : ""}>
        <p className="reveal font-medium text-accent">{category}</p>
        <h3
          id={`${slug}-name`}
          className={`reveal mt-1 text-[clamp(2.5rem,11vw,4.5rem)] leading-[0.92] wrap-anywhere short:text-5xl squat:text-5xl ${theatre ? "lg:text-[clamp(3.5rem,6vw,6.5rem)]" : "lg:text-[clamp(2.75rem,4.4vw,5rem)]"}`}
        >
          {name}
        </h3>
      </div>
      <div className={theatre ? "mt-5 lg:col-span-5 lg:col-start-8 lg:mt-0 lg:self-end" : "mt-5 squat:mt-3"}>
        <p className={`reveal max-w-[40ch] text-lg leading-snug text-strong ${theatre ? "" : "xl:text-xl"}`}>{summary}</p>
        <p className="mt-3 text-sm text-muted">{technologies.join(", ")}</p>
        <div className="mt-2 flex flex-wrap gap-x-6 font-medium">
          {screenshot?.clip && (
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-strong transition-colors hover:text-accent noscript:hidden"
            >
              {playing ? <Pause aria-hidden="true" className="size-4 fill-accent text-accent" /> : <Play aria-hidden="true" className="size-4 fill-accent text-accent" />}
              {playing ? "Pause" : screenshot.clip.action}
            </button>
          )}
          {more && (
            <Link href={more.href} className="inline-flex min-h-11 items-center text-strong underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent">
              {more.text}<span className="sr-only"> for {name}</span>
            </Link>
          )}
          {demo && <ExternalLink href={demo} label={`for ${name}`}>Live demo</ExternalLink>}
          {github && <ExternalLink href={github} label={`for ${name}`}>GitHub</ExternalLink>}
        </div>
        {small && <p className="mt-1 text-sm text-muted">{small}</p>}
        {credit && (
          <a href={credit.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent">
            {credit.text}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </>
  );
}
