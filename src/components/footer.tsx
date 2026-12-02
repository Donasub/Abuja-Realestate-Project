import { Logo } from "@/components/logo";
import { CHAPTERS, SITE } from "@/content/site";

const TITLE_BLOCK = [
  ["Project", "Your home"],
  ["Developer", "The Paradise Abuja"],
  ["Checked", "On site"],
  ["Scale", "1:1"],
  ["Date", "2026.12"],
  ["Sheet", "PA-001 · Rev 01"],
] as const;

/** The last sheet — the footer drawn as an architect's title block. */
export function Footer() {
  return (
    <footer id="footer" data-nav="light" className="graph-paper px-4 pb-5 pt-20 md:px-8">
      <div className="relative border-2 border-ink/60 p-1.5 md:p-2">
        <span aria-hidden className="absolute -left-px -top-px h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-b border-r border-paradise" />
        <span aria-hidden className="absolute -right-px -top-px h-4 w-4 -translate-y-1/2 translate-x-1/2 border-b border-l border-paradise" />
        <span aria-hidden className="absolute -bottom-px -left-px h-4 w-4 -translate-x-1/2 translate-y-1/2 border-r border-t border-paradise" />
        <span aria-hidden className="absolute -bottom-px -right-px h-4 w-4 translate-x-1/2 translate-y-1/2 border-l border-t border-paradise" />

        <div className="border border-ink/25 bg-paper/60">
          <div className="grid gap-12 px-6 pb-6 pt-12 md:grid-cols-[1.6fr_1fr_1fr] md:px-12 md:pt-16">
            <div>
              <p className="fig-label mb-4">The last sheet</p>
              <p className="max-w-md font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-ink md:text-3xl">
                One line from the first drawing to the keys in your hand — and it starts with an{" "}
                <a href="#inspect" className="text-paradise underline decoration-1 underline-offset-4">
                  inspection
                </a>
                .
              </p>
              <a href={`mailto:${SITE.email}`} className="mt-6 inline-block font-mono text-sm text-ink-soft hover:text-paradise">
                {SITE.email}
              </a>
            </div>
            <div>
              <p className="fig-label mb-4">Index</p>
              <ol className="space-y-2 text-sm">
                {CHAPTERS.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} className="group flex gap-3 text-ink-soft hover:text-paradise">
                      <span className="font-mono text-[11px] text-stone group-hover:text-paradise">{c.no}</span>
                      {c.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="fig-label mb-4">Office</p>
              <p className="text-sm leading-relaxed text-ink-soft">
                {SITE.office.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {SITE.phones.map((p) => (
                  <a key={p.href} href={p.href} className="block hover:text-paradise">
                    {p.label}
                  </a>
                ))}
              </p>
              <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {SITE.socials.map((s, i) => (
                  <span key={s.href}>
                    {i > 0 && <span className="mr-3 text-stone">/</span>}
                    <a href={s.href} target="_blank" rel="noreferrer" className="text-ink hover:text-paradise">
                      {s.label}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="grid border-t border-ink/25 md:grid-cols-[auto_1fr]">
            <div className="flex items-center border-b border-ink/25 px-6 py-6 md:border-b-0 md:border-r md:px-12">
              <Logo />
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              {TITLE_BLOCK.map(([k, v]) => (
                <div key={k} className="border-b border-r border-ink/15 px-4 py-3 last:border-r-0 lg:border-b-0">
                  <dt className="fig-label !text-[9px]">{k}</dt>
                  <dd className="mt-1 font-mono text-[12px] text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-stone">
        <span>© 2026 The Paradise Abuja Estates · {SITE.coords}</span>
        <a href="#welcome" className="hover:text-paradise">
          Back to sheet 01 ↑
        </a>
      </div>
    </footer>
  );
}
