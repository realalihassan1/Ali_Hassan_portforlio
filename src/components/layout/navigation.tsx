"use client";

import { MotionConfig, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { profile, sections } from "@/data/profile";
import { transitions } from "@/lib/motion";
import { useActiveSection } from "@/lib/use-active-section";

const links = sections.filter(({ id }) => id !== "contact");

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
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link href="/#top" className="inline-flex min-h-11 items-center font-medium tracking-tight text-strong">
            {profile.name}
            <span aria-hidden="true" className="text-accent">.</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {links.map(({ id, label }) => (
              <Link
                key={id}
                href={`/#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={`relative inline-flex h-16 items-center text-sm transition-colors ${active === id ? "text-strong" : "text-muted hover:text-strong"}`}
              >
                {label}
                {active === id && (
                  <motion.span
                    layoutId="nav-indicator"
                    transition={transitions.indicator}
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                  />
                )}
              </Link>
            ))}
            <Link
              href="/#contact"
              aria-current={active === "contact" ? "location" : undefined}
              className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm text-strong transition-colors hover:border-accent hover:text-accent aria-[current]:border-accent aria-[current]:text-accent"
            >
              Contact
            </Link>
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
        className="menu-dialog m-0 w-full max-w-none border-b border-line bg-surface text-body"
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
                className="block border-t border-line py-3.5 text-2xl tracking-tight text-strong aria-[current]:text-accent"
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
