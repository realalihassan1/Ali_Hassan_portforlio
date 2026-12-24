import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="shell flex min-h-svh flex-col items-start justify-center gap-6 outline-none">
      <h1 className="text-title leading-none">This page does not exist</h1>
      <p className="text-muted">The link may be old or mistyped.</p>
      <ButtonLink href="/">Back to the portfolio</ButtonLink>
    </main>
  );
}
