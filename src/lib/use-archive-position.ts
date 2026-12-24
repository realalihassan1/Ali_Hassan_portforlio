"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const smooth = (value: number) => value * value * (3 - 2 * value);

/**
 * Reads native scroll and never changes it. The position is a float: 2 means
 * project three is settled, 2.5 means halfway to the next one.
 */
export function useArchivePosition(list: RefObject<HTMLElement | null>) {
  const position = useRef(0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!list.current) return;
      const height = window.innerHeight;
      let next = 0;
      for (const item of Array.from(list.current.children).slice(1)) {
        const entered = (height - item.getBoundingClientRect().top) / (height * 0.92);
        next += smooth(Math.min(Math.max(entered, 0), 1));
      }
      position.current = next;
      setIndex(Math.round(next));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [list]);

  return { position, index };
}
