"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { FILMS } from "@/content/media";
import { useScrubVideo } from "@/lib/use-scrub-video";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** The welcome card covers this section's first screen; scrubbing waits for it to lift. */
const welcomeHeight = () => document.getElementById("welcome")?.offsetHeight ?? window.innerHeight;
const START = () => `top+=${welcomeHeight()} top`;

/**
 * 02 — The tour. A pinned scene scrubs the walkthrough film itself: a real
 * <video>, encoded all-intra, so scroll walks you from the gate, through
 * the hall, out to the terrace. The headline hands the stage to the film,
 * then a closing line arrives with the last frames.
 */
export function TourHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ready = useScrubVideo(sectionRef, videoRef, { src: FILMS.tour.src, start: START });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      // headline enters as the welcome card lifts off it
      const split = new SplitText(titleRef.current, { type: "chars" });
      gsap.set(split.chars, { opacity: 0, yPercent: 50, filter: "blur(8px)" });
      gsap.set("[data-hero-fade]", { opacity: 0, y: 24 });
      const intro = gsap
        .timeline({ paused: true })
        .to(split.chars, {
          opacity: 1,
          yPercent: 0,
          filter: "blur(0px)",
          stagger: 0.04,
          duration: 1,
          ease: "power3.out",
        })
        .to("[data-hero-fade]", { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power3.out" }, "-=0.5");
      ScrollTrigger.create({
        trigger: section,
        start: () => `top+=${welcomeHeight() * 0.4} top`,
        once: true,
        onEnter: () => intro.play(),
      });

      // the overlay hands the stage to the film, then a closing line appears
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: START,
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(overlayRef.current, { opacity: 0, duration: 0.18 }, 0.12)
        .fromTo("[data-hero-close]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.2 }, 0.78);
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="tour"
      data-chapter="tour"
      data-nav="film"
      className="relative z-10"
      style={{ marginTop: "calc(-1 * var(--pd-h))", height: "calc(var(--pd-h) + 320vh)" }}
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        {/* poster under the film until it's seekable */}
        <img src={FILMS.tour.poster} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-label="Walkthrough film — from the gate, through the hall, out to the terrace at golden hour"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
        {/* legibility over bright footage */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/55 via-transparent to-ink/50" />

        <div
          ref={overlayRef}
          className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white"
        >
          <p data-hero-fade className="mb-6 font-mono text-[11px] uppercase tracking-[0.5em] text-white/80">
            The Paradise Abuja · Est. 2018
          </p>
          <h2 ref={titleRef} className="font-serif text-[clamp(3.4rem,9vw,8.4rem)] leading-[0.95] tracking-[-0.01em]">
            A beautiful place
            <br />
            to live.
          </h2>
          <p data-hero-fade className="mt-7 max-w-md text-sm font-light leading-relaxed text-white/85 md:text-base">
            Scroll to walk through a Paradise home — from the gate, through the double-height hall, out to the
            terrace at golden hour.
          </p>
          <div
            data-hero-fade
            className="absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.45em] text-white/65">Begin the tour</span>
            <span className="relative h-12 w-px overflow-hidden bg-white/20">
              <span className="absolute inset-x-0 top-0 h-4 animate-[cue_1.8s_ease-in-out_infinite] bg-paradise-soft" />
            </span>
          </div>
        </div>

        {/* closing line as the terrace arrives */}
        <div data-hero-close className="absolute inset-x-0 bottom-16 z-10 px-6 text-center text-white opacity-0">
          <p className="font-serif text-3xl md:text-5xl">
            Life Camp · Katampe · Idu — <em className="text-[#ffb4a8]">finished to your taste</em>
          </p>
        </div>
      </div>
    </section>
  );
}
