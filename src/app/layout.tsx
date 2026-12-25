import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { education } from "@/data/background";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

const title = `${profile.name} | AI Engineer`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: profile.summary,
  authors: [{ name: profile.name, url: profile.github }],
  alternates: { canonical: "/" },
  openGraph: { title, description: profile.summary, type: "website", url: "/", siteName: profile.name },
  twitter: { card: "summary_large_image" },
};

/** Tells search engines who the page is about. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "AI Engineer",
  description: profile.summary,
  url: siteUrl,
  sameAs: [profile.github, profile.linkedin],
  worksFor: { "@type": "Organization", name: "ONEXA", url: "https://onexa1.com" },
  affiliation: { "@type": "CollegeOrUniversity", name: education.place },
};

export const viewport: Viewport = { themeColor: "#070c17", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} antialiased`}
    >
      <body>
        <a
          href="#main"
          className="sr-only z-50 bg-accent px-5 py-3 font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
        >
          Skip to content
        </a>
        <Navigation />
        {children}
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
