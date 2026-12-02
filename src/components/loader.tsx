"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MARK } from "@/content/brand";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Opening curtain on Paradise red: the mark traces itself, the counter runs,
 * and once fonts and the 3D key-fob are ready the curtain wipes up onto the
 * pendulum. Never longer than ~3s; skipped entirely for reduced motion.
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      queueMicrotask(() => setDone(true));
      return;
    }

    const html = document.documentElement;
    html.dataset.loading = "1";
    window.__lenis?.stop();

    let tileReady = false;
    const onTile = () => (tileReady = true);
    window.addEventListener("paradise:tile-ready", onTile);

    const polys = root.querySelectorAll<SVGPolygonElement>(".ld-mark polygon");
    const num = root.querySelector<HTMLElement>("[data-count]");
    const counter = { v: 0 };

    const intro = gsap.timeline();
    intro
      .to(polys, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.14 })
      .to(polys[0], { fill: "#f4f1ea", duration: 0.45 }, "-=0.25")
      .to(polys[1], { fill: "#121110", duration: 0.45 }, "<0.08")
      .fromTo("[data-ld-fade]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.6 }, 0.3)
      .to(
        counter,
        {
          v: 100,
          duration: 1.5,
          ease: "power2.inOut",
          onUpdate: () => {
            if (num) num.textContent = String(Math.round(counter.v)).padStart(3, "0");
          },
        },
        0,
      );

    let cancelled = false;
    const tile = new Promise<void>((resolve) => {
      if (tileReady) return resolve();
      window.addEventListener("paradise:tile-ready", () => resolve(), { once: true });
    });
    const ready = Promise.race([Promise.all([document.fonts.ready, tile]), wait(2800)]);

    let outro: gsap.core.Timeline | null = null;
    Promise.all([ready, wait(1650)]).then(() => {
      if (cancelled) return;
      outro = gsap
        .timeline({
          onComplete: () => {
            delete html.dataset.loading;
            window.__lenis?.start();
            setDone(true);
            window.dispatchEvent(new Event("paradise:entered"));
            ScrollTrigger.refresh();
          },
        })
        .to(root.querySelector(".ld-inner"), { y: -36, opacity: 0, duration: 0.45, ease: "power2.in" })
        .to(root, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "power4.inOut" }, "-=0.1");
    });

    return () => {
      cancelled = true;
      intro.kill();
      outro?.kill();
      window.removeEventListener("paradise:tile-ready", onTile);
      delete html.dataset.loading;
      window.__lenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="ld" aria-hidden="true" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
      <div className="ld-inner flex flex-col items-center text-center">
        <svg viewBox={MARK.viewBox} className="ld-mark h-24 w-auto overflow-visible md:h-28">
          <polygon points={MARK.graphite} pathLength={1} />
          <polygon points={MARK.red} pathLength={1} />
        </svg>
        <p
          data-ld-fade
          className="mt-8 font-display text-[clamp(28px,4vw,44px)] font-semibold leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_90]"
        >
          The Paradise
        </p>
        <p data-ld-fade className="mt-3 text-[10px] font-semibold uppercase tracking-[0.7em] text-paper/75">
          Abuja
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-6 pb-6 font-mono text-[11px] uppercase tracking-[0.3em] text-paper/70 md:px-10 md:pb-9">
        <span data-ld-fade>A beautiful place to live</span>
        <span data-ld-fade className="tabular-nums text-paper">
          <span data-count>000</span>%
        </span>
      </div>
    </div>
  );
}
