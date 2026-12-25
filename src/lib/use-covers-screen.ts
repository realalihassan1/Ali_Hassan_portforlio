"use client";

import { useEffect, useState, type RefObject } from "react";

/** True while any marked child of `root` reaches from the top of the screen to the bottom. */
export function useCoversScreen(root: RefObject<HTMLElement | null>, selector: string) {
  const [covers, setCovers] = useState(false);

  useEffect(() => {
    const elements = Array.from(root.current?.querySelectorAll(selector) ?? []);
    const top = new Set<Element>();
    const bottom = new Set<Element>();
    // Each observer watches a single line: the top edge of the screen, then the bottom edge.
    const watch = (line: Set<Element>, rootMargin: string) => {
      const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) line[isIntersecting ? "add" : "delete"](target);
        setCovers(elements.some((element) => top.has(element) && bottom.has(element)));
      }, { rootMargin });
      elements.forEach((element) => observer.observe(element));
      return observer;
    };
    const observers = [watch(top, "0px 0px -100% 0px"), watch(bottom, "-100% 0px 0px 0px")];
    return () => observers.forEach((observer) => observer.disconnect());
  }, [root, selector]);

  return covers;
}
