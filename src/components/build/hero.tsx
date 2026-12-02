"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { BUILD_STAGES } from "@/content/journey";
import { FILMS } from "@/content/media";
import { useScrubVideo } from "@/lib/use-scrub-video";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * 03 — Blueprint to keys. A pinned full-bleed scene drives the film frame
 * by frame — holographic plan → scale model → the built home — while a
 * drawing-scale meter (1:100 → 1:20 → 1:1) tracks the zoom from paper to
 * driveway. Light footage, so the chrome inverts: thin paper bands and ink.
 */
export function BuildHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const ready = useScrubVideo(sectionRef, videoRef, {
    src: FILMS.build.src,
    lazyMargin: "150% 0px",
    onProgress: (p) => {
      if (railRef.current) railRef.current.style.transform = `scaleY(${p})`;
      const idx = p < 0.33 ? 0 : p < 0.63 ? 1 : 2;
      sectionRef.current?.querySelectorAll<HTMLElement>("[data-scale-label]").forEach((el, i) => {
        el.classList.toggle("!text-paradise", i === idx);
        el.classList.toggle("!text-ink", i !== idx);
      });
    },
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      const split = new SplitText("[data-title]", { type: "lines", mask: "lines" });
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: "top 70%", once: true } })
        .fromTo(split.lines, { yPercent: 115 }, { yPercent: 0, stagger: 0.12, duration: 1, ease: "power4.out" })
        .fromTo(
          "[data-fade]",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" },
          "-=0.55",
        );

      const scrub = gsap.timeline({
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true },
      });
      scrub.to("[data-hero-head]", { opacity: 0, y: -50, duration: 0.08 }, 0.05);
      BUILD_STAGES.forEach((s, i) => {
        const el = `[data-stage="${i}"]`;
        scrub
          .fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.05 }, s.at[0])
          .to(el, { opacity: 0, y: -30, duration: 0.05 }, s.at[1]);
      });
      scrub.fromTo("[data-final]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08 }, 0.9);
    }, section);
    return () => ctx.revert();
  }, []);

  const paperHalo =
    "[text-shadow:0_1px_3px_rgba(244,241,234,0.95),0_2px_18px_rgba(244,241,234,0.95),0_6px_44px_rgba(244,241,234,0.9)]";

  return (
    <section ref={sectionRef} id="build" data-chapter="build" data-nav="light" className="relative h-[380vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-paper">
        <img src={FILMS.build.poster} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        <video
          ref={videoRef}
          muted
          playsInline
          preload="none"
          aria-label="Film — a holographic plan becomes a scale model, then the finished home"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
        {/* bright footage → thin paper bands, ink type (never a full wash) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-paper/90 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-paper via-paper/45 to-transparent" />

        {/* drafting corner marks */}
        <div aria-hidden className="pointer-events-none absolute inset-4 top-[calc(var(--nav-h)+12px)] z-10 md:inset-6 md:top-[calc(var(--nav-h)+16px)]">
          <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-ink/50" />
          <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-ink/50" />
          <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-ink/50" />
          <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-ink/50" />
        </div>

        {/* opening headline */}
        <div data-hero-head className="absolute inset-0 z-10 flex flex-col justify-end px-6 pb-20 md:px-12 md:pb-24">
          <p
            data-fade
            className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.38em] text-ink [text-shadow:0_1px_3px_rgba(244,241,234,1),0_0_12px_rgba(244,241,234,1),0_0_28px_rgba(244,241,234,0.95)]"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-paradise" />
            Paradise Abuja — designed &amp; built by one team
          </p>
          <h2
            data-title
            className={`font-display text-[clamp(2.6rem,min(7.4vw,15vh),7.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-ink [font-variation-settings:'wdth'_86] ${paperHalo}`}
          >
            From blueprint
            <br />
            to keys<span className="text-paradise">.</span>
          </h2>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p
              data-fade
              className="max-w-md text-sm font-light leading-relaxed text-ink-soft [text-shadow:0_1px_14px_rgba(244,241,234,0.9)]"
            >
              Scroll — your home grows from a sketch of light to the house itself: drawn, modelled and built by the
              people who will hand you the keys.
            </p>
            <div data-fade className="hidden items-center gap-3 md:flex">
              <span className="fig-label !text-ink-soft">Scroll to build</span>
              <span className="relative h-10 w-px overflow-hidden bg-ink/25">
                <span className="absolute inset-x-0 top-0 h-3 animate-[cue_1.8s_ease-in-out_infinite] bg-paradise" />
              </span>
            </div>
          </div>
        </div>

        {/* stage annotations, synced to the film */}
        {BUILD_STAGES.map((s, i) => (
          <div
            key={s.code}
            data-stage={i}
            className={`absolute top-[17%] z-10 max-w-md px-6 opacity-0 md:px-12 ${
              i % 2 ? "right-0 text-right" : "left-0 text-left"
            }`}
          >
            <span
              aria-hidden
              className="absolute -inset-x-6 -inset-y-10 -z-10 rounded-[3rem] bg-paper/85 blur-2xl md:-inset-x-10 md:-inset-y-14"
            />
            <p className="fig-label mb-2 !text-paradise [text-shadow:0_1px_3px_rgba(244,241,234,0.95),0_2px_16px_rgba(244,241,234,0.95)]">
              {s.code} — scale {s.scale}
            </p>
            <p
              className={`font-display text-3xl font-extrabold uppercase leading-snug tracking-[-0.02em] text-ink md:text-5xl ${paperHalo}`}
            >
              {s.name}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft [text-shadow:0_1px_2px_rgba(244,241,234,0.95),0_1px_14px_rgba(244,241,234,0.95)]">
              {s.line}
            </p>
          </div>
        ))}

        {/* closing beat — rides the solid paper band */}
        <div data-final className="absolute inset-x-0 bottom-[9%] z-10 px-6 text-center opacity-0">
          <p
            className={`font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.025em] text-ink md:text-7xl ${paperHalo}`}
          >
            We build at every scale<span className="text-paradise">.</span>
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm font-light leading-relaxed text-ink-soft">
            One developer, one contract, one unbroken line from the first drawing to the keys in your hand.
          </p>
        </div>

        {/* drawing-scale meter */}
        <div className="absolute right-8 top-1/2 z-10 hidden -translate-y-1/2 items-start gap-4 md:flex">
          <div className="flex h-44 flex-col justify-between text-right">
            {BUILD_STAGES.map((s, i) => (
              <span
                key={s.scale}
                data-scale-label
                className={`fig-label !tracking-[0.2em] transition-colors duration-300 ${
                  i === 0 ? "!text-paradise" : "!text-ink"
                }`}
              >
                {s.scale}
              </span>
            ))}
          </div>
          <div className="relative h-44 w-[3px] bg-ink/15">
            <div
              ref={railRef}
              className="absolute left-0 top-0 h-full w-full origin-top bg-paradise"
              style={{ transform: "scaleY(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
