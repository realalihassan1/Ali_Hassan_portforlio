import { About } from "@/components/sections/about";
import { Education, Experience, Expertise } from "@/components/sections/background";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Insight } from "@/components/sections/insight";
import { Projects } from "@/components/sections/projects";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Hero />
      <About />
      <Projects />
      <Insight />
      <Experience />
      <Expertise />
      <Education />
      <Contact />
    </main>
  );
}
