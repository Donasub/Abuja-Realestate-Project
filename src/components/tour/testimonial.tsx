"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TESTIMONIAL } from "@/content/journey";

gsap.registerPlugin(ScrollTrigger);

/** A Paradise street at full bleed, drifting under a homeowner's words. */
export function Testimonial() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-parallax-img]",
        { yPercent: -14 },
        { yPercent: 14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(
        "[data-parallax-card]",
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 60%", once: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} data-nav="light" className="relative h-[72vh] overflow-hidden bg-ink md:h-[92vh]">
      <div data-parallax-img className="absolute inset-x-0 -top-[14%] h-[128%]">
        <img
          src={TESTIMONIAL.image.src}
          alt={TESTIMONIAL.image.alt}
          loading="lazy"
          className="h-full w-full object-cover object-[60%_50%]"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
      <figure
        data-parallax-card
        className="absolute bottom-8 left-5 right-5 max-w-md bg-paper/95 p-8 shadow-[0_30px_80px_-30px_rgba(18,17,16,0.55)] backdrop-blur-sm md:bottom-16 md:left-16 md:right-auto md:p-10"
      >
        <p className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.36em] text-paradise">
          <span className="h-px w-6 bg-paradise" />
          {TESTIMONIAL.eyebrow}
        </p>
        <blockquote className="font-serif text-2xl leading-snug text-ink md:text-[2rem] md:leading-[1.2]">
          “{TESTIMONIAL.quote}”
        </blockquote>
        <figcaption className="mt-5 text-[11px] uppercase tracking-[0.24em] text-ink/55">
          — {TESTIMONIAL.who}, {TESTIMONIAL.role}
        </figcaption>
      </figure>
    </section>
  );
}
