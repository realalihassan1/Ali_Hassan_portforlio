import { Highlight } from "@/components/ui/section";
import { insight } from "@/data/insight";

/** A closer look at one project, linked from its place in the archive. */
export function Insight() {
  return (
    <section id="insight-in-detail" aria-labelledby="insight-title" className="border-t border-line py-24 md:py-36">
      <div className="shell">
        <h2 id="insight-title" className="reveal-title max-w-[20ch] text-title leading-[1.02]">
          Insight CRM, from search to <Highlight>personal email</Highlight>
        </h2>
        <p className="reveal mt-8 max-w-[60ch] text-lead">
          Lead generation, outreach and customer records share one workspace, as the foundation of a complete business
          solution. Sending limits and opt-out checks are built in to protect the sender&rsquo;s reputation and lower the
          risk of spam filtering or a blocked account.
        </p>
        <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-3 lg:gap-10">
          {insight.map(({ title, points }) => (
            <div key={title} className="reveal border-t border-line pt-6">
              <h3 className="text-2xl leading-tight">{title}</h3>
              <ul className="mt-5 max-w-[60ch] space-y-4 leading-relaxed">
                {points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
