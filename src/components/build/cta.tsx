"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Fig. 05 — your sheet. The red band that hands you to the building types. */
export function BuildCta() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const split = new SplitText("[data-cta-title]", { type: "lines", mask: "lines" });
      gsap.fromTo(
        split.lines,
        { yPercent: 112 },
        { yPercent: 0, stagger: 0.1, duration: 0.95, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 60%" } },
      );
      gsap.fromTo(
        "[data-cta-fade]",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 50%" },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} data-nav="light" className="relative overflow-hidden bg-paradise px-5 py-28 text-paper md:px-10 md:py-36">
      <div className="grain" aria-hidden />
      <p data-cta-fade className="relative mb-8 font-mono text-[10px] uppercase tracking-[0.3em] text-paper/70">
        Fig. 05 — your sheet
      </p>
      <h2
        data-cta-title
        className="relative font-display text-[clamp(2.8rem,8.4vw,8rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.02em] [font-variation-settings:'wdth'_86]"
      >
        Let&apos;s build
        <br />
        yours.
      </h2>
      <div className="relative mt-12 flex flex-wrap items-center gap-4">
        <a
          data-cta-fade
          href="#types"
          className="border border-paper bg-paper px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-ink transition-colors hover:bg-transparent hover:text-paper"
        >
          Choose a building type
        </a>
        <a
          data-cta-fade
          href="#inspect"
          className="border border-paper/60 px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
        >
          Book a site inspection
        </a>
        <p data-cta-fade className="max-w-xs text-sm font-light leading-relaxed text-paper/80 md:ml-4">
          Bring your budget, your family&apos;s wish-list or just your questions — we&apos;ll walk the estate with you.
        </p>
      </div>
    </section>
  );
}
