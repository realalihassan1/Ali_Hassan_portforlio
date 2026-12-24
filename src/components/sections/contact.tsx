import { ExternalLink } from "@/components/ui/external-link";
import { Highlight, Section } from "@/components/ui/section";
import { profile } from "@/data/profile";

export function Contact() {
  return (
    <Section id="contact" title={<>Have a problem worth <Highlight>solving?</Highlight></>}>
      <a
        href={`mailto:${profile.email}`}
        className="reveal inline-block break-all border-b border-line py-3 text-[clamp(1.25rem,3.6vw,3rem)] leading-tight tracking-tight text-strong transition-colors hover:border-accent hover:text-accent"
      >
        {profile.email}
      </a>
      <div className="mt-8 flex gap-8">
        <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        <ExternalLink href={profile.github}>GitHub</ExternalLink>
      </div>
    </Section>
  );
}
