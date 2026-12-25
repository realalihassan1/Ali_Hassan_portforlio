import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { profile } from "@/data/profile";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

const title = `${profile.name} | AI Engineer`;

export const metadata: Metadata = {
  title,
  description: profile.summary,
  openGraph: { title, description: profile.summary, type: "website" },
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
      </body>
    </html>
  );
}
