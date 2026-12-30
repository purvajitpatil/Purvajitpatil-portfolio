import { ArrowUpRight } from "lucide-react";
import { Rise, SplitHeading } from "@/components/effects/Motion";
import { testedOn, type Evidence, type Link } from "@/data/evidence";

const H2 = "text-[clamp(2.1rem,4vw,4.4rem)] leading-[0.95] font-medium tracking-[-0.05em]";

function Links({ links }: { links: Link[] }) {
  return (
    <ul className="flex flex-wrap gap-x-7 gap-y-2">
      {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="wire font-head font-medium">{l.label}<ArrowUpRight size={15} className="ml-1 inline" aria-hidden="true" /></a></li>)}
    </ul>
  );
}

/** One request on its way through the system, below the layers it passes. */
export function Flow({ flow }: Pick<Evidence, "flow">) {
  return (
    <div className="mt-16 lg:mt-24">
      <h3 className="lead">{flow.title}</h3>
      <Rise as="ol" className="mt-8 grid gap-x-8 lg:grid-cols-5">
        {flow.steps.map((s, i) => (
          <li key={s} className="border-t border-line py-5 max-lg:grid max-lg:grid-cols-[2.5rem_1fr]">
            <span aria-hidden="true" className="font-head text-2xl text-amber tabular-nums">{i + 1}</span>
            <p className="leading-relaxed text-ink/85 lg:mt-4">{s}</p>
          </li>
        ))}
      </Rise>
    </div>
  );
}

/** Results with their method and limits, a piece of the code, the tests and the decisions. */
export function Proof({ evidence: { results, code, tests, testsNote, tradeoffs } }: { evidence: Evidence }) {
  return (
    <>
      <section id="results" tabIndex={-1} aria-labelledby="results-title" className="scroll-mt-20 border-t border-line bg-deep py-24 outline-none lg:py-32">
        <div className="shell">
          <SplitHeading id="results-title" className={`max-w-[16em] ${H2}`}>{results.title}</SplitHeading>
          <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-12">
            <Rise as="ul" className="lg:col-span-6">{results.method.map((m) => <li key={m} className="border-t border-line py-5 text-lg leading-relaxed text-ink/90">{m}</li>)}</Rise>
            <div className="lg:col-span-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left tabular-nums">
                  <caption className="pb-4 text-left text-sm text-mute">{results.table.caption}</caption>
                  <thead><tr className="border-b border-ink/40 text-sm">{results.table.head.map((h) => <th key={h} scope="col" className="py-3 pr-4 font-medium">{h}</th>)}</tr></thead>
                  <tbody>
                    {results.table.rows.map(([name, ...cells]) => (
                      <tr key={name} className="border-b border-line align-top"><th scope="row" className="py-3.5 pr-4 font-normal">{name}</th>{cells.map((c, i) => <td key={i} className={`py-3.5 pr-4 max-sm:text-sm ${c.length < 9 ? "whitespace-nowrap" : ""}`}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-8 border-l-2 border-amber pl-4 leading-relaxed"><span className="font-semibold text-amber">What this does not show. </span>{results.caveat}</p>
              <div className="mt-8"><Links links={results.sources} /></div>
            </div>
          </div>
        </div>
      </section>

      <section id="code" tabIndex={-1} aria-labelledby="code-title" className="shell scroll-mt-20 py-24 outline-none lg:py-32">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SplitHeading id="code-title" className={H2}>{code.title}</SplitHeading>
            <p className="mt-6 text-lg leading-relaxed text-ink/90">{code.text}</p>
            <p className="mt-8 mb-3 text-sm text-mute">More to read</p>
            <Links links={code.more} />
          </div>
          <figure className="min-w-0 lg:col-span-7">
            <pre tabIndex={0} aria-label={`Code from ${code.file.label}`} className="overflow-x-auto rounded-2xl border border-line bg-deep p-5 font-mono text-[0.8rem] leading-relaxed lg:p-7 lg:text-sm"><code>{code.lines}</code></pre>
            <figcaption className="mt-4 text-sm text-mute">Lines are wrapped or left out to fit. The original: <a href={code.file.href} target="_blank" rel="noreferrer" className="wire break-all text-ink">{code.file.label}</a></figcaption>
          </figure>
        </div>
      </section>

      <section id="tests" tabIndex={-1} aria-labelledby="tests-title" className="scroll-mt-20 border-t border-line py-24 outline-none lg:py-32">
        <div className="shell grid gap-x-16 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SplitHeading id="tests-title" className={H2}>Tests that pass</SplitHeading>
            <dl className="mt-8">{tests.map((t) => <div key={t.text} className="flex items-baseline gap-5 border-t border-line py-4"><dt className="order-2 text-ink/85">{t.text}</dt><dd className="min-w-[1.7em] font-head text-5xl font-medium tracking-[-0.04em] tabular-nums">{t.count}</dd></div>)}</dl>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">Counted on {testedOn}, on a fresh copy of the repository. {testsNote}</p>
          </div>
          <div className="lg:col-span-7">
            <SplitHeading id="tradeoffs-title" className={H2}>Decisions and their price</SplitHeading>
            <Rise as="ul" className="mt-8">{tradeoffs.map((t) => <li key={t.title} className="gap-x-8 border-t border-line py-5 sm:grid sm:grid-cols-[14rem_1fr]"><h3 className="text-lg font-medium">{t.title}</h3><p className="leading-relaxed text-ink/85 max-sm:mt-2">{t.text}</p></li>)}</Rise>
          </div>
        </div>
      </section>
    </>
  );
}
