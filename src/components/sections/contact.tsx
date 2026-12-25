import { ExternalLink } from "@/components/ui/external-link";
import { Section } from "@/components/ui/section";
import { profile } from "@/data/profile";

export function Contact() {
  return (
    <Section id="contact" paper title="Have a problem worth solving?">
      <a
        href={`mailto:${profile.email}`}
        className="reveal inline-block border-b-2 border-accent py-2 text-[clamp(1.25rem,4.4vw,3.75rem)] leading-tight font-medium tracking-tight break-all text-strong transition-colors hover:text-accent"
      >
        {profile.email}
      </a>
      <div className="mt-8 flex gap-8 text-lg">
        <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        <ExternalLink href={profile.github}>GitHub</ExternalLink>
      </div>
    </Section>
  );
}
