"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import {
  FILTER_OPTIONS,
  HOMES,
  PLANS,
  TYPE_LABEL,
  fromPrice,
  matches,
  naira,
  nairaShort,
  planBreakdown,
  type Filters,
  type Home,
  type PlanId,
} from "@/content/homes";
import { UnitThumb } from "./unit-thumb";

type Pose = [x: number, y: number, scale: number, blur: number, opacity: number];

/** [x vw, y svh, scale, blur px, opacity] by depth — −1 has walked past the camera. */
const DESKTOP: Record<number, Pose> = {
  [-1]: [-30, 7, 1.34, 12, 0],
  0: [0, 0, 1, 0, 1],
  1: [17, -28, 0.58, 2, 1],
  2: [27.5, -40, 0.42, 4.5, 0.92],
  3: [34, -48, 0.31, 8, 0.65],
  4: [38, -53, 0.24, 12, 0],
};
const MOBILE: Record<number, Pose> = {
  [-1]: [-62, 4, 1.3, 12, 0],
  0: [0, 0, 1, 0, 1],
  1: [37, -3.5, 0.62, 2.5, 1],
  2: [56, -6.5, 0.46, 6, 0.78],
  3: [68, -8.5, 0.35, 10, 0],
  4: [72, -9.5, 0.3, 12, 0],
};

function pose(slot: number, table: Record<number, Pose>): Pose {
  const v = Math.max(-1, Math.min(4, slot));
  const lo = Math.floor(v);
  const hi = Math.ceil(v);
  const t = v - lo;
  return table[lo].map((a, k) => a + (table[hi][k] - a) * t) as Pose;
}

const initialSlots = (n: number) => Array.from({ length: n }, (_, i) => (n >= 3 && i === n - 1 ? -1 : i));

function wrap(s: number, n: number) {
  if (n < 2) return s;
  let v = s;
  while (v < -1) v += n;
  while (v > n - 1) v -= n;
  return v;
}

const raf2 = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));
const two = (n: number) => String(n).padStart(2, "0");

/**
 * 05 — The homes. A street of real Paradise homes stands one behind
 * another, going out of focus with distance. Drag, use the arrows or
 * ticks, or click a home waiting behind: the front home walks out past the
 * camera, the next steps forward, the page takes its tone and a giant
 * number rolls behind. Filter by estate, type, size and budget.
 */
export function Runway() {
  const { filters, setFilters, resetFilters, addToShortlist, shortlist } = useSite();
  const homes = useMemo(() => HOMES.filter((h) => matches(h, filters)), [filters]);
  const n = homes.length;
  const key = homes.map((h) => h.id).join(",");

  const [state, setState] = useState(() => ({ key, slots: initialSlots(n) }));
  const slots = state.key === key ? state.slots : initialSlots(n);
  const [still, setStill] = useState<number[]>([]);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [seen, setSeen] = useState(false);
  const [enteredKey, setEnteredKey] = useState<string | null>(null);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [hot, setHot] = useState(-1);
  const [plans, setPlans] = useState<Record<string, PlanId>>({});
  const [mobile, setMobile] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const slotsRef = useRef(slots);
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragVal = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    slotsRef.current = slots;
  });

  const entering = !seen || enteredKey !== key;
  const settled = settledKey === key;
  const table = mobile ? MOBILE : DESKTOP;
  const front = Math.max(0, slots.indexOf(0));
  const home: Home | undefined = homes[front];

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // the street assembles the first time you reach it
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // …and again whenever the filters change the line-up
  useEffect(() => {
    if (!seen) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const id = raf2(() => {
      setEnteredKey(key);
      t = setTimeout(() => setSettledKey(key), 2200);
    });
    return () => {
      cancelAnimationFrame(id);
      if (t) clearTimeout(t);
    };
  }, [seen, key]);

  const commit = useCallback(
    (next: number[]) => {
      slotsRef.current = next;
      setState({ key, slots: next });
    },
    [key],
  );

  /** One step along the street; wrapped homes jump without a transition. */
  const step = useCallback(
    (dir: number) => {
      if (n < 2) return;
      setHot(-1);
      const cur = slotsRef.current;
      const jump = new Set<number>();
      const base = cur.map((s, i) => {
        if (s >= n - 1) {
          jump.add(i);
          return s - n;
        }
        return s;
      });
      const pre = base.slice();
      const next = base.map((s, i) => {
        let t = s - dir;
        if (t < -1) {
          t += n;
          pre[i] = n - 1;
          jump.add(i);
        }
        return t;
      });
      if (jump.size) {
        setStill([...jump]);
        commit(pre);
        raf2(() => {
          setStill([]);
          commit(next);
        });
      } else {
        commit(next);
      }
    },
    [n, commit],
  );

  const go = useCallback(
    (delta: number) => {
      if (timer.current) clearTimeout(timer.current);
      const dir = delta > 0 ? 1 : -1;
      let left = Math.abs(delta);
      const tick = () => {
        if (!left) return;
        step(dir);
        left -= 1;
        if (left) timer.current = setTimeout(tick, 380);
      };
      tick();
    },
    [step],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  /* drag the street ------------------------------------------------- */

  const onStageDown = (e: React.PointerEvent) => {
    if ((e.pointerType === "mouse" && e.button !== 0) || (e.target as HTMLElement).closest(".rw-spot")) return;
    dragRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const onStageMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || n < 2) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      d.moved = true;
      setDragging(true);
      setHot(-1);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    const width = sectionRef.current?.clientWidth || 1;
    const v = Math.max(-1.4, Math.min(1.4, -dx / (width * (mobile ? 0.42 : 0.22))));
    dragVal.current = v;
    setDrag(v);
  };

  const endDrag = useCallback(() => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d?.moved) return;
    const v = dragVal.current;
    const dir = Math.abs(v) > 0.22 ? (v > 0 ? 1 : -1) : 0;
    const cur = slotsRef.current;
    const frozen = cur.map((s) => wrap(s - v, n));
    const target = cur.map((s) => {
      let t = s - dir;
      if (t < -1) t += n;
      if (t > n - 1) t -= n;
      return t;
    });
    const jump = target.map((t, i) => (Math.abs(t - frozen[i]) > 2 ? i : -1)).filter((i) => i >= 0);
    setStill(cur.map((_, i) => i));
    commit(frozen);
    dragVal.current = 0;
    setDrag(0);
    setDragging(false);
    raf2(() => {
      setStill(jump);
      commit(target);
      raf2(() => setStill([]));
    });
  }, [n, commit]);

  useEffect(() => {
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [endDrag]);

  const onLean = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !sectionRef.current) return;
    const r = sectionRef.current.getBoundingClientRect();
    sectionRef.current.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
  };

  /* actions --------------------------------------------------------- */

  const planOf = (unitId: string): PlanId => plans[unitId] ?? "outright";

  const shortlistUnit = (h: Home, unitId: string, title: string) =>
    addToShortlist({ homeId: h.id, unitId, plan: planOf(unitId) }, `${h.name} · ${title} added to your shortlist`);

  const bookHome = (h: Home) => {
    const unit = h.units.find((u) => !u.soldOut) ?? h.units[0];
    shortlistUnit(h, unit.id, unit.title);
  };

  const setFilter = (k: keyof Filters, v: string) => setFilters({ [k]: v } as Partial<Filters>);
  const filtered = Object.entries(filters).some(([, v]) => v !== "any");

  /* render ---------------------------------------------------------- */

  return (
    <section
      ref={sectionRef}
      id="homes"
      data-chapter="homes"
      data-nav="light"
      className={`rw${dragging ? " is-drag" : ""}`}
      style={{ "--tone": home?.tone ?? "#e9e4da" } as React.CSSProperties}
      onPointerMove={onLean}
      aria-label="The homes"
    >
      <div className="grain" aria-hidden="true" />

      <div className="rw-intro">
        <p className="rw-season">The Paradise collection · 2027</p>
        <h2 className="rw-title">
          <span>
            <i>Homes for long,</i>
          </span>
          <span>
            <i>easy days.</i>
          </span>
        </h2>
      </div>

      <form className="rw-filters" aria-label="Find your home" onSubmit={(e) => e.preventDefault()}>
        <span className="rw-filters-label">Find yours</span>
        {(Object.keys(FILTER_OPTIONS) as (keyof Filters)[]).map((k) => (
          <label key={k} className={`rw-select ${filters[k] !== "any" ? "is-set" : ""}`}>
            <span className="sr-only">{k}</span>
            <select value={filters[k]} onChange={(e) => setFilter(k, e.target.value)}>
              {FILTER_OPTIONS[k].map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </label>
        ))}
        <span className="rw-count" aria-live="polite">
          {n} {n === 1 ? "home" : "homes"}
        </span>
        {filtered && (
          <button type="button" className="rw-clear" onClick={resetFilters}>
            Clear
          </button>
        )}
      </form>

      {home ? (
        <>
          <div className="rw-numeral" aria-hidden="true">
            <span style={{ "--n": front } as React.CSSProperties}>
              {homes.map((h, i) => (
                <b key={h.id}>{two(i + 1)}</b>
              ))}
            </span>
          </div>
          <div className="rw-floor" aria-hidden="true" />
          <div className="rw-pool" aria-hidden="true" />

          <div
            key={key}
            className={`rw-stage${settled ? " is-settled" : ""}`}
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label="Homes on the street"
            onPointerDown={onStageDown}
            onPointerMove={onStageMove}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                go(1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                go(-1);
              }
            }}
          >
            {homes.map((h, i) => {
              const eff = wrap(slots[i] - drag, n);
              const p = pose(entering ? Math.min(4, eff + 1.6) : eff, table);
              const isFront = slots[i] === 0 && !dragging;
              const waiting = slots[i] >= 1 && slots[i] <= 3;
              return (
                <div
                  key={h.id}
                  className={`rw-figure${isFront ? " is-front" : ""}${still.includes(i) ? " is-still" : ""}`}
                  aria-hidden={!isFront}
                  style={
                    {
                      "--x": p[0].toFixed(3),
                      "--y": p[1].toFixed(3),
                      "--s": p[2].toFixed(4),
                      "--b": `${p[3].toFixed(2)}px`,
                      "--o": entering ? 0 : p[4].toFixed(3),
                      "--d": Math.max(0, eff).toFixed(2),
                      "--i": i,
                      zIndex: eff < -0.5 ? 30 : Math.round(20 - 4 * eff),
                      pointerEvents: p[4] < 0.3 ? "none" : undefined,
                      cursor: waiting ? "pointer" : undefined,
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    if (waiting && !dragRef.current?.moved) go(slots[i]);
                  }}
                >
                  <div className="rw-lean">
                    <span className="rw-shadow" />
                    <div className="rw-body">
                      <img className="rw-refl" src={h.image} alt="" draggable={false} style={{ objectPosition: h.focus }} />
                      <div className="rw-plate">
                        <img
                          className="rw-img"
                          src={h.image}
                          alt={isFront ? h.alt : ""}
                          draggable={false}
                          loading={i < 4 ? "eager" : "lazy"}
                          style={{ objectPosition: h.focus }}
                        />
                        {h.status && <span className="rw-status">{h.status}</span>}
                      </div>
                      {isFront &&
                        h.spots.map((s, k) => (
                          <button
                            key={s.label}
                            type="button"
                            className={`rw-spot${hot === k ? " is-hot" : ""}${s.x > 60 ? " rw-spot--left" : ""}`}
                            style={{ left: `${s.x}%`, top: `${s.y}%`, "--k": k } as React.CSSProperties}
                            aria-label={s.label}
                            onPointerEnter={() => setHot(k)}
                            onPointerLeave={() => setHot(-1)}
                            onFocus={() => setHot(k)}
                            onBlur={() => setHot(-1)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setHot(k);
                            }}
                          >
                            <i />
                            <span className="rw-tag">{s.label}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rw-look" key={`look-${home.id}`}>
            <p className="rw-count-look">
              <span>Home {two(front + 1)}</span> <span>/ {two(n)}</span>
              {home.status && <em>{home.status}</em>}
            </p>
            <h3 className="rw-name">
              <span>{home.name}</span>
            </h3>
            <p className="rw-meta">
              {TYPE_LABEL[home.type]} · {home.estate}
              {home.beds ? ` · ${home.beds} bed` : ""} · {home.area.toLocaleString("en-US")} m²
            </p>
            <p className="rw-line">{home.line}</p>
            <a href="#inspect" className="rw-all" onClick={() => bookHome(home)}>
              <span>Book an inspection</span>
              <span>from {nairaShort(fromPrice(home))}</span>
            </a>
          </div>

          <ul className="rw-pieces" key={`units-${home.id}`} aria-label={`Units and prices for ${home.name}`}>
            {home.units.map((u, k) => {
              const plan = planOf(u.id);
              const pb = planBreakdown(u.price, plan);
              const inList = shortlist.some((s) => s.key === `${u.id}:${plan}`);
              return (
                <li key={u.id} className={`rw-piece${u.soldOut ? " is-sold" : ""}`} style={{ "--k": k } as React.CSSProperties}>
                  <span className="rw-thumb">
                    <UnitThumb layout={u.layout} />
                  </span>
                  <div className="rw-info">
                    <p className="rw-no">
                      {two(front + 1)}.{k + 1}
                      <span>{u.note}</span>
                    </p>
                    <h4>{u.title}</h4>
                    <p className="rw-price" title={naira(u.price)}>
                      {plan === "outright" ? (
                        <>
                          <b>{nairaShort(u.price)}</b>
                          {u.compareAt && u.compareAt > u.price ? <s>{nairaShort(u.compareAt)}</s> : null}
                        </>
                      ) : (
                        <>
                          <b>{nairaShort(pb.deposit)}</b> <small>deposit</small>
                          <small className="rw-monthly">
                            then {nairaShort(pb.monthly)}/mo × {pb.months}
                          </small>
                        </>
                      )}
                    </p>
                    <div className="rw-buy">
                      {u.soldOut ? (
                        <span className="rw-sold">Sold</span>
                      ) : (
                        <label className="rw-size">
                          <span className="sr-only">Payment plan for {u.title}</span>
                          <select
                            value={plan}
                            onChange={(e) => setPlans((p) => ({ ...p, [u.id]: e.target.value as PlanId }))}
                          >
                            {PLANS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      <button
                        type="button"
                        className={`rw-add${inList ? " is-in" : ""}`}
                        disabled={u.soldOut}
                        aria-label={inList ? `${u.title} is on your shortlist` : `Add ${u.title} to your shortlist`}
                        onClick={() => shortlistUnit(home, u.id, u.title)}
                      >
                        {inList ? "✓" : "+"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="rw-step">
            <button type="button" aria-label="Previous home" onClick={() => go(-1)} disabled={n < 2}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <div className="rw-ticks" role="tablist" aria-label="Choose a home">
              {homes.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  role="tab"
                  aria-selected={i === front}
                  aria-label={`Home ${i + 1}, ${h.name}`}
                  className={i === front ? "is-on" : ""}
                  onClick={() => {
                    const d = (i - front + n) % n;
                    go(d > n / 2 ? d - n : d);
                  }}
                >
                  <i />
                </button>
              ))}
            </div>
            <button type="button" aria-label="Next home" onClick={() => go(1)} disabled={n < 2}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>

          <p className="rw-hint" aria-hidden="true">
            <i />
            Drag to walk the street
          </p>
        </>
      ) : (
        <div className="rw-empty">
          <p className="rw-empty-title">No home matches that — yet.</p>
          <p>New phases open often. Widen the search, or tell us exactly what you need and we&apos;ll call you first.</p>
          <div>
            <button type="button" onClick={resetFilters}>
              Clear filters
            </button>
            <a href="#inspect">Tell us what you need</a>
          </div>
        </div>
      )}
    </section>
  );
}
