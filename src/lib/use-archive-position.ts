"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** How far before the first project, and past the last one, the camera travels. */
const APPROACH = 0.7;
const DEPARTURE = 0.5;

/** ScrollTrigger measures the page on setup, which would cancel a smooth scroll already under way. */
const scrollSettled = () =>
  new Promise<void>((resolve) => {
    let last = -1;
    const check = () => {
      if (window.scrollY === last) return resolve();
      last = window.scrollY;
      setTimeout(check, 200);
    };
    check();
  });

/**
 * GSAP ScrollTrigger turns native scroll into a camera position. Nothing is pinned
 * and scroll speed never changes. The position is a float: 2 means project three is
 * settled, 2.5 means halfway to the next, and a negative value is the approach.
 */
export function useArchivePosition(list: RefObject<HTMLElement | null>) {
  const position = useRef(-APPROACH);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};

    // Loaded after the page is interactive, so it never delays the first view.
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger"), document.fonts.ready])
      .then(async (modules) => {
        await scrollSettled();
        return modules;
      })
      .then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !list.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const items = Array.from(list.current.children);
      const camera = { arrive: 0, travel: items.slice(1).map(() => 0), leave: 0 };
      const update = () => {
        const travelled = camera.travel.reduce((sum, value) => sum + value, 0);
        position.current = (camera.arrive - 1) * APPROACH + travelled + camera.leave * DEPARTURE;
        setIndex(Math.round(travelled));
      };
      const context = gsap.context(() => {
        items.forEach((item, order) => {
          const [target, key] = order === 0 ? [camera, "arrive"] : [camera.travel, String(order - 1)];
          gsap.to(target, {
            [key]: 1,
            ease: "sine.inOut",
            onUpdate: update,
            scrollTrigger: { trigger: item, start: "top bottom", end: "top 6%", scrub: true },
          });
        });
        gsap.to(camera, {
          leave: 1,
          ease: "sine.in",
          onUpdate: update,
          scrollTrigger: { trigger: list.current, start: "bottom bottom", end: "bottom top", scrub: true },
        });
      });
      update();
      cleanup = () => context.revert();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [list]);

  return { position, index };
}
