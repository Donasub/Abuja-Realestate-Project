"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT =
  "Since 2018, The Paradise Abuja has handed over more than 1,500 homes across Abuja's most serene neighbourhoods. We build the roads and the landscape before the houses — then let you finish yours to your own taste, and pay for it over twelve to eighteen months.";

const STATS = [
  ["1,500+", "Homes delivered since 2018"],
  ["4", "Estates — Life Camp I & II, Katampe, Idu"],
  ["12–18", "Month payment plans"],
] as const;

/** The developer — the statement lights up word by word as you read it. */
export function Developer() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll("[data-word]");
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: "top 72%", end: "bottom 45%", scrub: 0.3 },
    });
    tl.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.05, duration: 0.4, ease: "none" });
    const stats = gsap.fromTo(
      el.querySelectorAll("[data-stat]"),
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el.querySelector("[data-stats]"), start: "top 85%" },
      },
    );
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      stats.scrollTrigger?.kill();
      stats.kill();
    };
  }, []);

  return (
    <section ref={ref} id="developer" data-nav="light" className="relative bg-paper">
      <div className="mx-auto max-w-5xl px-6 py-32 md:py-48">
        <span className="mb-10 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.42em] text-paradise">
          <span className="h-px w-8 bg-paradise" />
          The developer
        </span>
        <p className="font-serif text-[clamp(2rem,4vw,3.4rem)] leading-[1.18] tracking-[-0.005em] text-ink">
          {STATEMENT.split(" ").map((w, i) => (
            <span key={i} data-word className="inline-block whitespace-pre">
              {w}{" "}
            </span>
          ))}
        </p>
        <div data-stats className="mt-16 grid gap-10 border-t border-ink/12 pt-10 sm:grid-cols-3">
          {STATS.map(([k, label]) => (
            <div key={label} data-stat>
              <p className="font-serif text-5xl text-paradise md:text-6xl">{k}</p>
              <p className="mt-2 max-w-[22ch] text-[11px] uppercase leading-relaxed tracking-[0.22em] text-ink/55">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
