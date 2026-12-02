"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Logo, Mark } from "@/components/logo";
import { useSite } from "@/components/site-context";
import { AUDIENCES } from "@/content/pendulum";
import { createPendulum, type PendulumEngine } from "./engine";

gsap.registerPlugin(ScrollTrigger);

/**
 * 01 — Welcome. A glossy Paradise key-fob swings on a long cord below a
 * question; the cord wipes the page from question (paper) to answer (red).
 * Grab the fob and throw it. Pick who you are and the questions change.
 * As you scroll, the whole card lifts away like a curtain onto the tour.
 */
export function Pendulum() {
  const rootRef = useRef<HTMLElement>(null);
  const engineRef = useRef<PendulumEngine | null>(null);
  const [aud, setAud] = useState(0);
  const { setIntent, setFilters } = useSite();
  const audience = AUDIENCES[aud];
  // the engine owns these nodes after mount (it rotates the questions),
  // so React only ever renders their first values
  const initial = AUDIENCES[0];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const engine = createPendulum(root, {
      audience: AUDIENCES[0],
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onTileReady: () => window.dispatchEvent(new Event("paradise:tile-ready")),
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // the welcome card lifts away, scaling and rounding, as the tour arrives
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const card = root.querySelector(".pd-card");
    const tween = gsap.fromTo(
      card,
      { scale: 1, borderRadius: 0 },
      {
        scale: 0.9,
        borderRadius: 40,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const pick = (i: number) => {
    setAud(i);
    setIntent(AUDIENCES[i].id);
    engineRef.current?.setAudience(AUDIENCES[i]);
  };

  const follow = () => {
    if (audience.filters) setFilters(audience.filters);
  };

  return (
    <section ref={rootRef} id="welcome" data-chapter="welcome" className="pd" aria-labelledby="pd-title">
      <div className="pd-card curtain-shadow">
        {/* answer side — red */}
        <div className="pd-layer pd-a" aria-hidden="true">
          <div className="pd-brand">
            <Logo tone="on-red" />
          </div>
          <p className="pd-line">
            <span data-a>{initial.answer}</span>
          </p>
        </div>

        {/* question side — paper */}
        <div className="pd-layer pd-q" aria-hidden="true">
          <div className="pd-brand">
            <Logo tone="brand" />
          </div>
          <p className="pd-line">
            <span data-q>{initial.questions[0].text}</span>
          </p>
        </div>

        <p className="pd-line pd-measure" aria-hidden="true">
          <span data-measure />
        </p>

        <h1 id="pd-title" className="sr-only">
          The Paradise Abuja. {audience.questions.map((x) => x.text).join(" ")} {audience.answer}
        </h1>

        <a className="pd-hit" href={initial.answerHref} onClick={follow} aria-label={initial.answer} />

        <svg className="pd-cord" aria-hidden="true">
          <line x1="0" y1="0" x2="0" y2="0" />
          <circle r="4" cx="0" cy="0" />
        </svg>
        <div className="pd-shadow" aria-hidden="true" />
        <canvas className="pd-gl" aria-hidden="true" />
        <div className="pd-tile-css" aria-hidden="true">
          <Mark tone="light" className="h-[58%] w-auto" />
        </div>
        <div className="pd-grab" role="presentation" title="Grab the key and throw it" />

        <header className="pd-top">
          <a href="#welcome" className="pd-brand-hit" aria-label="The Paradise Abuja" />
          <a href="#inspect" className="pd-cta">
            Book an inspection
          </a>
        </header>

        <div className="pd-chips" role="group" aria-label="I'm here to">
          <span className="pd-chips-label">I&apos;m here to</span>
          {AUDIENCES.map((a, i) => (
            <button key={a.id} type="button" className="pd-chip" aria-pressed={i === aud} onClick={() => pick(i)}>
              <i aria-hidden="true" />
              {a.label}
            </button>
          ))}
        </div>

        <footer className="pd-foot">
          <p className="pd-pill">Apartments · Terraces · Duplexes · Plots</p>
          <p className="pd-pill pd-pill--soft">Life Camp · Katampe · Idu</p>
          <span className="pd-scroll" aria-hidden="true">
            Scroll to enter
            <span>
              <span />
            </span>
          </span>
        </footer>

        <div className="grain" aria-hidden="true" />
      </div>
    </section>
  );
}
