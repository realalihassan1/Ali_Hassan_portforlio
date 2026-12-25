import Link from "next/link";
import { profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="py-10 text-strong">
      <div className="shell flex flex-wrap items-center justify-between gap-4">
        <p>© 2026 {profile.name}</p>
        <Link href="/#top" className="inline-flex min-h-11 items-center transition-colors hover:text-accent">
          Back to top
        </Link>
      </div>
    </footer>
  );
}
