import { insight } from "@/data/insight";

/** A closer look at Insight, on the same cream sheet as its room. */
export function InsightDetail() {
  return (
    <div id="insight-in-detail" role="group" aria-labelledby="insight-title" className="paper py-24 md:py-36">
      <div className="shell">
        <h3 id="insight-title" className="reveal-title max-w-[16ch] text-title leading-[0.95]">From search to personal email</h3>
        <ol className="mt-14 border-t-2 border-strong md:mt-24">
          {insight.map(({ title, text }) => (
            <li key={title} className="reveal grid gap-x-10 gap-y-3 border-b border-line py-8 md:py-10 lg:grid-cols-12 lg:items-baseline">
              <h4 className="text-5xl leading-none font-semibold tracking-tight text-accent md:text-7xl lg:col-span-5">{title}</h4>
              <p className="max-w-[44ch] text-lead leading-snug text-strong lg:col-span-7">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
