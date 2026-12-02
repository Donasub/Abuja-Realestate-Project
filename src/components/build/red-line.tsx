"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MILESTONES } from "@/content/journey";

gsap.registerPlugin(ScrollTrigger);

/**
 * Fig. 04 — the red line. A single Paradise-red line draws itself down the
 * page as you scroll; each milestone node lights, and its stub reaches out
 * to the card, the moment the line arrives.
 */
export function RedLine() {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const list = listRef.current;
    const track = trackRef.current;
    if (!el || !list || !track) return;

    const ctx = gsap.context(() => {
      const nodes = Array.from(list.querySelectorAll<HTMLElement>("[data-node]"));
      let stops: number[] = [];
      let total = 1;
      const measure = () => {
        const lastNode = nodes[nodes.length - 1];
        total = lastNode.offsetTop + (lastNode.parentElement?.offsetTop ?? 0) + 8;
        track.style.height = `${total}px`;
        stops = nodes.map((n) => ((n.parentElement?.offsetTop ?? 0) + n.offsetTop + 8) / total);
      };
      measure();

      ScrollTrigger.create({
        trigger: list,
        start: "top 78%",
        end: "bottom 88%",
        scrub: true,
        invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (self) => {
          const p = self.progress;
          if (lineRef.current) lineRef.current.style.transform = `scaleY(${p})`;
          nodes.forEach((node, i) => {
            const lit = p >= stops[i] - 0.005;
            node.classList.toggle("lit", lit);
            const stub = node.nextElementSibling;
            if (stub?.hasAttribute("data-stub")) stub.classList.toggle("lit", lit);
          });
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 80%" } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="process"
      data-nav="light"
      className="graph-paper relative border-b border-ink/10 px-5 py-28 md:px-10 md:py-40"
    >
      <p className="fig-label mb-4">Fig. 04 — the red line</p>
      <h2 className="max-w-3xl font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-ink [font-variation-settings:'wdth'_86] md:text-7xl">
        Eighteen months,
        <br />
        one line<span className="text-paradise">.</span>
      </h2>
      <p className="mt-6 max-w-md text-sm font-light leading-relaxed text-ink-soft">
        From the first inspection to the keys, every Paradise purchase follows the same line — and you can see
        exactly where yours is.
      </p>

      <div className="relative mx-auto mt-24 max-w-4xl">
        <div
          ref={trackRef}
          aria-hidden
          className="absolute left-5 top-0 w-[2px] -translate-x-1/2 bg-ink/12 md:left-1/2"
        >
          <div
            ref={lineRef}
            className="absolute left-0 top-0 h-full w-full origin-top bg-paradise"
            style={{ transform: "scaleY(0)" }}
          />
        </div>
        <ol ref={listRef} className="relative space-y-20 md:space-y-28">
          {MILESTONES.map((m, i) => (
            <li
              key={m.n}
              className={`relative flex pl-14 md:pl-0 ${i % 2 ? "md:justify-end" : "md:justify-start"}`}
            >
              <span
                data-node
                className="absolute left-5 top-8 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-ink/25 bg-paper transition-all duration-300 md:left-1/2 [&.lit]:scale-110 [&.lit]:border-paradise [&.lit]:bg-paradise [&.lit]:shadow-[0_0_0_6px_rgba(186,0,0,0.14)]"
              />
              <span
                data-stub
                className={`absolute left-5 top-[38px] h-[2px] w-9 origin-left scale-x-0 bg-paradise transition-transform duration-500 ease-out md:left-1/2 md:w-14 [&.lit]:scale-x-100 ${
                  i % 2 ? "" : "md:origin-right md:-translate-x-full"
                }`}
              />
              <div
                data-step
                className={`w-full max-w-sm border border-ink/15 bg-paper p-7 shadow-[0_16px_50px_-24px_rgba(18,17,16,0.35)] ${
                  i % 2 ? "md:text-right" : ""
                }`}
              >
                <div className={`flex items-baseline justify-between gap-4 ${i % 2 ? "md:flex-row-reverse" : ""}`}>
                  <span className="font-display text-4xl font-bold tracking-[-0.03em] text-paradise">{m.n}</span>
                  <span className="fig-label">{m.wk}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-ink">{m.name}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-ink-soft">{m.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
