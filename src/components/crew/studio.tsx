"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mark } from "@/components/logo";
import { useSite } from "@/components/site-context";
import { BUILDING_TYPES, nairaShort, typeStats, type TypeId } from "@/content/homes";
import { SITE } from "@/content/site";
import { buildScene, prepare, reveal } from "./engine";
import { Elevation } from "./elevations";
import { T } from "./typed";

gsap.registerPlugin(ScrollTrigger);

const ROLES = ["architect", "engineer", "surveyor", "QS", "interiors", "landscape", "site lead", "M&E", "roofer", "mason", "painter", "electrician"];
const AGENTS = 24;
const LAYERS = 284;

type Sel = { x: number; y: number; w: number; h: number; label: string } | null;

const TYPES = BUILDING_TYPES.map((t) => {
  const s = typeStats(t.id);
  const m = s.from / 1e6;
  return { ...t, stats: s, fromM: m, dec: Number.isInteger(m) ? 0 : 2 };
});

/**
 * 04 — Building types. The page becomes a design tool and the Paradise crew
 * — two dozen labelled cursors — builds the board in front of you: guides,
 * frames, five elevations traced line by line, the real photographs scanned
 * in, names typed, prices counted. Then hover anything to select it,
 * Figma-style; the inspector reads out the type, and a click walks you to
 * those homes on the runway.
 */
export function TypesStudio() {
  const rootRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const lastTarget = useRef<HTMLElement | null>(null);
  const [run, setRun] = useState(0);
  const [built, setBuilt] = useState(false);
  const [sel, setSel] = useState<Sel>(null);
  const [inspect, setInspect] = useState<TypeId>("apartment");
  const { setFilters } = useSite();

  // build when the studio scrolls into view — and again on "rebuild"
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal(root);
      queueMicrotask(() => setBuilt(true));
      return;
    }
    const ctx = gsap.context(() => prepare(root), root);
    let layer: HTMLElement | null = null;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      setBuilt(false);
      ctx.add(() => {
        layer = buildScene(root, {
          agents: Array.from(root.querySelectorAll<HTMLElement>(".cr-agent")),
          status: root.querySelector<HTMLElement>(".cr-status"),
          layers: LAYERS,
          every: 0.045,
          fillEvery: 0.085,
          onDone: () => setBuilt(true),
        }).layer;
      });
    };
    const trigger = ScrollTrigger.create({ trigger: root, start: "top 65%", once: true, onEnter: start });
    if (run > 0) start();

    // a resize mid-build would misalign the blueprint — finish instantly
    let width = window.innerWidth;
    const onResize = () => {
      if (!started || Math.abs(window.innerWidth - width) < 2) return;
      width = window.innerWidth;
      ctx.revert();
      layer?.remove();
      reveal(root);
      root.querySelectorAll<HTMLElement>(".cr-agent").forEach((a) => (a.style.opacity = "0"));
      setBuilt(true);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      trigger.kill();
      ctx.revert();
      layer?.remove();
    };
  }, [run]);

  const select = useCallback((target: HTMLElement | null) => {
    const board = boardRef.current;
    if (!board || !target) {
      lastTarget.current = null;
      setSel(null);
      return;
    }
    if (target === lastTarget.current) return;
    lastTarget.current = target;
    const b = board.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    setSel({ x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, label: target.dataset.label ?? "Layer" });
    const id = target.closest<HTMLElement>("[data-type-id]")?.dataset.typeId as TypeId | undefined;
    if (id) setInspect(id);
  }, []);

  const onBoardMove = (e: React.PointerEvent) => {
    if (!built || e.pointerType === "touch") return;
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-sel]");
    select(t && boardRef.current?.contains(t) ? t : null);
  };

  const pickLayer = (id: string) => {
    if (!built) return;
    select(document.getElementById(id));
  };

  const goHomes = (id: TypeId) => setFilters({ type: id, estate: "any", beds: "any", budget: "any" });

  const cur = TYPES.find((t) => t.id === inspect) ?? TYPES[0];

  return (
    <section ref={rootRef} id="types" data-chapter="types" data-nav="dark" className="cr" aria-label="Building types">
      <div className="cr-app">
        {/* toolbar */}
        <div className="cr-bar">
          <Mark tone="light" className="h-5 w-auto shrink-0" />
          <span className="cr-file" data-b="type" data-o="4" data-label="File">
            <T s="paradise / building-types — 2027" />
          </span>
          <span className="cr-tabs" data-b="fade" data-o="5" data-label="Tabs">
            <b>Design</b>
            <span>Prototype</span>
            <span>Inspect</span>
          </span>
          <button type="button" className={`cr-replay ${built ? "on" : ""}`} onClick={() => setRun((r) => r + 1)}>
            <span aria-hidden="true">↺</span> Rebuild
          </button>
          <span className="cr-bar-right" data-b="fade" data-o="6" data-label="Actions">
            <span className="cr-crew" aria-hidden="true">
              <i />
              <i />
              <i />
              <em>{AGENTS} crew</em>
            </span>
            <a href="#inspect" className="cr-share">
              Book inspection ↗
            </a>
          </span>
        </div>

        {/* layers */}
        <aside className="cr-panel cr-layers" aria-label="Layers">
          <p className="cr-pn-h">
            <span>Layers</span>
            <span>{BUILDING_TYPES.length + 6}</span>
          </p>
          <ul data-b="fade" data-o="40" data-label="Layer list">
            <li className="cr-ly cr-ly--frame">
              <i>#</i>Building types
            </li>
            <li className="cr-ly" onPointerEnter={() => pickLayer("cr-eyebrow")}>
              <i>T</i>Eyebrow
            </li>
            <li className="cr-ly is-on" onPointerEnter={() => pickLayer("cr-h1")}>
              <i>T</i>Headline · H2
            </li>
            <li className="cr-ly" onPointerEnter={() => pickLayer("cr-intro")}>
              <i>¶</i>Intro
            </li>
            {TYPES.map((t) => (
              <li key={t.id} className="cr-ly" onPointerEnter={() => pickLayer(`cr-card-${t.id}`)}>
                <i>▣</i>
                {t.no} {t.name}
              </li>
            ))}
            <li className="cr-ly cr-ly--frame cr-ly--link">
              <a href="#homes">
                <i>#</i>The homes
              </a>
            </li>
            <li className="cr-ly cr-ly--frame cr-ly--link">
              <a href="#inspect">
                <i>#</i>Inspection
              </a>
            </li>
          </ul>
        </aside>

        {/* stage */}
        <div className="cr-stage">
          <div className="cr-ruler cr-ruler--x" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} style={{ left: i * 100 }}>
                {i * 100}
              </span>
            ))}
          </div>
          <div className="cr-ruler cr-ruler--y" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} style={{ top: i * 100 }}>
                {i * 100}
              </span>
            ))}
          </div>

          <div ref={boardRef} className="cr-board" onPointerMove={onBoardMove} onPointerLeave={() => select(null)}>
            <span className="cr-board-tag" aria-hidden="true">
              Building types — <b className="cr-on-d">Desktop</b>
              <b className="cr-on-m">Mobile</b>
            </span>
            <div className="cr-board-grid" aria-hidden="true" />

            <div className="cr-head">
              <div>
                <p id="cr-eyebrow" className="cr-eyebrow" data-sel data-label="Text" data-b="type" data-o="3">
                  <T s="(04) — Building types" />
                </p>
                <h2 className="cr-title" aria-label="Five ways to live in Paradise.">
                  <span id="cr-h1" data-sel data-label="H2" data-b="type" data-o="1">
                    <T s="Five ways" />
                  </span>
                  <span data-sel data-label="H2" data-b="type" data-o="2">
                    <T s="to live in Paradise." />
                  </span>
                </h2>
              </div>
              <div className="cr-intro-wrap">
                <p id="cr-intro" className="cr-intro" data-sel data-label="Paragraph" data-b="fade" data-o="36">
                  From a two-bedroom flat on the ridge to a serviced plot for the home you&apos;ve always drawn — every
                  type built by one crew, every one finished to your taste.
                </p>
                <div className="cr-ctas" data-sel data-label="Buttons" data-b="fade" data-o="37">
                  <a href="#homes" className="cr-btn" onClick={() => setFilters({ type: "any" })}>
                    Walk the homes →
                  </a>
                  <a href="#inspect" className="cr-link">
                    Book an inspection
                  </a>
                </div>
              </div>
            </div>

            <div className="cr-types">
              {TYPES.map((t, i) => (
                <a
                  key={t.id}
                  id={`cr-card-${t.id}`}
                  href="#homes"
                  className={`cr-card ${inspect === t.id && built ? "is-on" : ""}`}
                  data-sel
                  data-label={`Card · ${t.name}`}
                  data-type-id={t.id}
                  onClick={() => goHomes(t.id)}
                  onFocus={() => setInspect(t.id)}
                  aria-label={`${t.name} — ${t.label}, from ${nairaShort(t.stats.from)}. See these homes.`}
                >
                  <div className="cr-media">
                    <img
                      className="cr-photo"
                      src={t.image}
                      alt=""
                      loading="lazy"
                      draggable={false}
                      data-b="scan"
                      data-o={15 + i}
                      data-label="Image · 4:3"
                    />
                  </div>
                  <div className="cr-draw">
                    <Elevation type={t.id} order={10 + i} />
                    <span className="cr-plan-tag">Elevation</span>
                  </div>
                  <p className="cr-card-name" data-b="type" data-o={20 + i} data-label="H3">
                    <span className="cr-card-no">{t.no}</span> <T s={t.name} />
                  </p>
                  <p className="cr-card-meta" data-b="fade" data-o={25 + i} data-label="Meta">
                    {t.id === "plot" ? t.stats.area : `${t.stats.beds} bed · ${t.stats.area}`}
                  </p>
                  <p className="cr-card-from" data-b="count" data-o={30 + i} data-label="Price">
                    <span>from</span>{" "}
                    <b data-n={t.fromM} data-dec={t.dec} data-prefix="₦" data-suffix="M">
                      {nairaShort(t.stats.from)}
                    </b>
                  </p>
                </a>
              ))}
            </div>

            {sel && (
              <div
                className="cr-sel"
                style={{ transform: `translate(${sel.x}px, ${sel.y}px)`, width: sel.w, height: sel.h }}
                aria-hidden="true"
              >
                <span className="cr-sel-tag">
                  {sel.label} · {Math.round(sel.w)}×{Math.round(sel.h)}
                </span>
                <i />
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
        </div>

        {/* inspector */}
        <aside className="cr-panel cr-inspect" aria-label="Inspector" aria-live="polite">
          <p className="cr-pn-h">
            <span>Inspector</span>
            <span>Design</span>
          </p>
          <div className="cr-grp" data-b="fade" data-o="41" data-label="Frame">
            <p className="cr-g-h">Frame</p>
            <div className="cr-fields">
              <span>
                <i>W</i>
                {sel ? Math.round(sel.w) : "—"}
              </span>
              <span>
                <i>H</i>
                {sel ? Math.round(sel.h) : "—"}
              </span>
              <span>
                <i>X</i>
                {sel ? Math.round(sel.x) : "—"}
              </span>
              <span>
                <i>Y</i>
                {sel ? Math.round(sel.y) : "—"}
              </span>
            </div>
          </div>
          <div className="cr-grp" data-b="fade" data-o="42" data-label="Type">
            <p className="cr-g-h">
              {cur.no} · {cur.name}
            </p>
            <p className="cr-insp-label">{cur.label}</p>
            <p className="cr-insp-blurb">{cur.blurb}</p>
            <dl className="cr-spec">
              <div>
                <dt>Bedrooms</dt>
                <dd>{cur.stats.beds}</dd>
              </div>
              <div>
                <dt>Bathrooms</dt>
                <dd>{cur.stats.baths}</dd>
              </div>
              <div>
                <dt>{cur.id === "plot" ? "Plot size" : "Built area"}</dt>
                <dd>{cur.stats.area}</dd>
              </div>
              <div>
                <dt>From</dt>
                <dd className="text-paradise-soft">{nairaShort(cur.stats.from)}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>12–18 mo</dd>
              </div>
              <div>
                <dt>Available</dt>
                <dd>
                  <i className="cr-dot" /> {cur.stats.units} units
                </dd>
              </div>
            </dl>
            <p className="cr-g-h mt-5">Estates</p>
            <p className="cr-chips">
              {cur.stats.estates.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </p>
            <a href="#homes" className="cr-insp-cta" onClick={() => goHomes(cur.id)}>
              See {cur.name.toLowerCase()} homes →
            </a>
          </div>
        </aside>

        {/* status bar */}
        <div className="cr-foot">
          <span data-b="type" data-o="44" data-label="Meta">
            <T s={`${SITE.coords} — Abuja`} />
          </span>
          <span className="cr-foot-hint">Hover to select · click to walk the homes</span>
          <span data-b="type" data-o="45" data-label="Meta">
            <T s="100% · © 2026 — Paradise Abuja" />
          </span>
        </div>
      </div>

      {/* the crew */}
      <div className="cr-agents" aria-hidden="true">
        {Array.from({ length: AGENTS }, (_, i) => (
          <div key={i} className={`cr-agent${i % 3 === 2 ? " red" : ""}`}>
            <span className="cr-ripple" />
            <svg viewBox="0 0 24 24" width="17" height="17">
              <path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z" />
            </svg>
            {i % 2 === 0 && <span className="cr-tag">{ROLES[(i / 2) % ROLES.length]}</span>}
          </div>
        ))}
      </div>

      <div className="cr-status" aria-live="polite">
        <i />
        <span className="cr-st-text">Surveying the site…</span>
        <span className="cr-st-bar">
          <b />
        </span>
      </div>
    </section>
  );
}
