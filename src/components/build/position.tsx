"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const STATS = [
  { k: "1,500+", s: "homes drawn, built & handed over" },
  { k: "2018", s: "building in Abuja since" },
  { k: "18", s: "months to own — not decades" },
];

/** Fig. 02 — the position: one team from drawing to keys, underlined by hand. */
export function Position() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const split = new SplitText("[data-claim]", { type: "lines", mask: "lines" });
      gsap.fromTo(
        split.lines,
        { yPercent: 110 },
        { yPercent: 0, stagger: 0.09, duration: 0.9, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 62%" } },
      );
      const pen = el.querySelector<SVGPathElement>("[data-pen]");
      if (pen) {
        const len = pen.getTotalLength();
        gsap.fromTo(
          pen,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", scrollTrigger: { trigger: el, start: "top 45%" } },
        );
      }
      gsap.fromTo(
        "[data-stat]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-stats]", start: "top 80%" },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="approach"
      data-nav="light"
      className="graph-paper relative border-y border-ink/10 px-5 py-28 md:px-10 md:py-40"
    >
      <p className="fig-label mb-10">Fig. 02 — the position</p>
      <h2
        data-claim
        className="max-w-5xl font-display text-[clamp(1.9rem,4.4vw,4rem)] font-medium leading-[1.1] tracking-[-0.025em] text-ink [font-variation-settings:'wdth'_88]"
      >
        Most developers sell you a plot and a promise.{" "}
        <span className="relative inline-block whitespace-nowrap">
          We are
          <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute bottom-[0.02em] left-0 h-[0.2em] w-full overflow-visible">
            <path
              data-pen
              d="M3 9 C 50 3, 90 12, 130 7 S 190 6, 197 8"
              fill="none"
              stroke="#ba0000"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </span>{" "}
        the builders — architects, engineers and site crews under one roof, so nothing is lost between the drawing
        and your keys.
      </h2>
      <div
        data-stats
        className="mt-20 grid max-w-4xl grid-cols-1 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-3"
      >
        {STATS.map((t) => (
          <div key={t.s} data-stat className="bg-paper px-7 py-8">
            <p className="font-display text-5xl font-bold tracking-[-0.03em] text-ink">
              {t.k}
              <span className="text-paradise">.</span>
            </p>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-stone">{t.s}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
