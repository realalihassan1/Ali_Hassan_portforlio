"use client";

import { MotionConfig, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { profile, sections } from "@/data/profile";
import { transitions } from "@/lib/motion";
import { useActiveSection } from "@/lib/use-active-section";

export function Navigation() {
  const active = useActiveSection();
  const menu = useRef<HTMLDialogElement>(null);

  // A modal menu must not stay open once the desktop links take over.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => desktop.matches && menu.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <header className="fixed inset-x-0 top-0 z-40 bg-bg">
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link href="/#top" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight text-strong">
            {profile.name}
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
            {sections.map(({ id, label }) => (
              <Link
                key={id}
                href={`/#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={`relative inline-flex h-16 items-center text-sm transition-colors ${active === id ? "text-accent" : "text-strong hover:text-accent"}`}
              >
                {label}
                {active === id && (
                  <motion.span
                    layoutId="nav-indicator"
                    transition={transitions.indicator}
                    className="absolute inset-x-0 top-0 h-1 bg-accent"
                  />
                )}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className="-mr-2.5 grid size-11 place-items-center text-strong lg:hidden"
          >
            <Menu aria-hidden="true" className="size-6" />
          </button>
        </div>
      </header>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && menu.current?.close()}
        className="menu-dialog m-0 w-full max-w-none bg-surface text-body"
      >
        <div className="shell pb-8">
          <div className="flex h-16 items-center justify-end">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => menu.current?.close()}
              className="-mr-2.5 grid size-11 place-items-center text-strong"
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>
          <nav aria-label="Mobile">
            {sections.map(({ id, label }) => (
              <Link
                key={id}
                href={`/#${id}`}
                onClick={() => menu.current?.close()}
                aria-current={active === id ? "location" : undefined}
                className="block border-t border-line py-3 text-3xl font-semibold tracking-tight text-strong aria-[current]:text-accent"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </MotionConfig>
  );
}
