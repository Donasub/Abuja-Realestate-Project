import type { Audience } from "@/content/pendulum";
import { createTile, type Tile } from "./tile";

export type PendulumEngine = {
  setAudience: (a: Audience) => void;
  destroy: () => void;
};

type Box = { l: number; r: number; t: number; b: number };

const PERIOD = 3.6; // seconds per full swing
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * The pendulum: a long cord hangs from a pivot far above the viewport and
 * the key-fob swings below the headline. The cord line is extended across
 * the whole card and used as a wiper — the answer layer is clipped to the
 * half-plane left of it, the question layer to the right — so the words
 * change exactly where the cord passes. Every return from the right
 * extreme (answer fully shown) brings the next question.
 *
 * Plain DOM + rAF; React only mounts the markup and passes the audience.
 */
export function createPendulum(
  root: HTMLElement,
  opts: { audience: Audience; reduced: boolean; onTileReady?: () => void },
): PendulumEngine {
  const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
  const card = q<HTMLElement>(".pd-card");
  const layerA = q<HTMLElement>(".pd-a");
  const layerQ = q<HTMLElement>(".pd-q");
  const textA = q<HTMLElement>("[data-a]");
  const textQ = q<HTMLElement>("[data-q]");
  const measure = q<HTMLElement>("[data-measure]");
  const hit = q<HTMLAnchorElement>(".pd-hit");
  const cordSvg = q<SVGSVGElement>(".pd-cord");
  const cordLine = q<SVGLineElement>(".pd-cord line");
  const cordDot = q<SVGCircleElement>(".pd-cord circle");
  const shadow = q<HTMLElement>(".pd-shadow");
  const grab = q<HTMLElement>(".pd-grab");
  const canvas = q<HTMLCanvasElement>(".pd-gl");
  const cssTile = q<HTMLElement>(".pd-tile-css");
  const foot = q<HTMLElement>(".pd-foot");

  let audience = opts.audience;
  let qi = 0;

  // geometry
  let W = 1;
  let H = 1;
  let mobile = false;
  let pivot = { x: 0, y: 0 };
  let cord = 1;
  let amp = 0.3;
  let size = 100;
  let box: Box | null = null;
  let shrink = 1;

  // physics
  let phase = -Math.PI / 2; // open on the left extreme: the question reads first
  let off = 0;
  let offV = 0;
  let theta = -0.3;
  let omega = 0;
  let lastSign = 0;
  let drag: { theta: number } | null = null;
  const samples: { t: number; a: number }[] = [];

  let tile: Tile | null = null;
  let destroyed = false;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let lastHref = "";

  /* ---------------------------------------------------------------- */
  /* measuring                                                         */
  /* ---------------------------------------------------------------- */

  // the card may be scaled by the scroll curtain; work in its own pixels
  const cardScale = () => {
    const w = card.getBoundingClientRect().width;
    return w && card.offsetWidth ? w / card.offsetWidth : 1;
  };

  function textBox(): Box {
    const origin = card.getBoundingClientRect();
    const s = cardScale();
    const range = document.createRange();
    let l = Infinity;
    let r = -Infinity;
    let t = Infinity;
    let b = -Infinity;
    const strings = [...audience.questions.map((x) => x.text), audience.answer];
    for (const str of strings) {
      measure.textContent = str;
      range.selectNodeContents(measure);
      const rect = range.getBoundingClientRect();
      l = Math.min(l, (rect.left - origin.left) / s);
      r = Math.max(r, (rect.right - origin.left) / s);
      t = Math.min(t, (rect.top - origin.top) / s);
      b = Math.max(b, (rect.bottom - origin.top) / s);
    }
    measure.textContent = "";
    return { l, r, t, b };
  }

  const tileSize = () =>
    mobile ? Math.min(W * 0.18, 74) : Math.min(clamp(W * 0.075, 84, 138), H * 0.15);

  function solve() {
    const margin = mobile ? 12 : 26;
    const needed = Math.atan((Math.max(W / 2 - box!.l, box!.r - W / 2) + margin) / (box!.t - pivot.y));
    cord = box!.b + 1.05 * size - pivot.y;
    const allowed = Math.asin(Math.min(0.98, (W / 2 - size * (mobile ? 0.5 : 0.75)) / cord));
    return { needed, allowed };
  }

  /** Fit the headline so the cord can clear it and the fob clears the footer. */
  function layout() {
    W = card.offsetWidth || 1;
    H = card.offsetHeight || 1;
    mobile = W < 700;
    size = tileSize();
    pivot = { x: W / 2, y: -H * (mobile ? 2 : 1.1) };
    cordSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    tile?.resize(W, H);

    shrink = 1;
    root.style.setProperty("--pd-shrink", "1");
    // the fob must clear the footer pills — and, on phones, the chip bar above them
    const chips = q<HTMLElement>(".pd-chips");
    const chipsTop = chips && chips.offsetTop > H / 2 ? chips.offsetTop - 10 : Infinity;
    const footTop = Math.min(foot ? foot.offsetTop - 10 : H - 10, chipsTop);

    for (let i = 0; i < 7; i++) {
      box = textBox();
      const { needed, allowed } = solve();
      const fobBottom = box.b + 1.75 * size;
      if ((needed <= allowed && fobBottom <= footTop) || shrink <= 0.5) {
        amp = Math.min(needed, allowed);
        return;
      }
      const fx = needed > allowed ? Math.tan(allowed) / Math.tan(needed) : 1;
      const fy =
        fobBottom > footTop ? Math.max(0.5, (footTop - 1.75 * size - box.t) / Math.max(1, box.b - box.t)) : 1;
      shrink = Math.max(0.5, shrink * Math.max(0.62, Math.min(fx, fy)) * 0.985);
      root.style.setProperty("--pd-shrink", shrink.toFixed(3));
    }
    box = textBox();
    amp = Math.min(...Object.values(solve()));
  }

  /* ---------------------------------------------------------------- */
  /* the wiper                                                         */
  /* ---------------------------------------------------------------- */

  /** The card rectangle cut by the cord line; `left` keeps the answer side. */
  function halfPlane(dx: number, dy: number, left: boolean) {
    const corners: [number, number][] = [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ];
    const side = (x: number, y: number) => (dx * (y - pivot.y) - dy * (x - pivot.x)) * (left ? 1 : -1);
    const pts: [number, number][] = [];
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = corners[i];
      const [x2, y2] = corners[(i + 1) % 4];
      const s1 = side(x1, y1);
      const s2 = side(x2, y2);
      if (s1 >= 0) pts.push([x1, y1]);
      if (s1 >= 0 !== s2 >= 0) {
        const t = s1 / (s1 - s2);
        pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
      }
    }
    if (!pts.length) return "polygon(0 0, 0 0, 0 0)";
    return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  }

  /* ---------------------------------------------------------------- */
  /* the loop                                                          */
  /* ---------------------------------------------------------------- */

  function frame(now: number) {
    raf = 0;
    if (destroyed || !visible) return;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    phase += (2 * Math.PI * dt) / PERIOD;
    const base = opts.reduced ? amp : amp * Math.sin(phase);
    if (drag) {
      off = drag.theta - base;
      offV = 0;
    } else {
      offV += (-7 * off - 1.1 * offV) * dt;
      off += offV * dt;
    }
    const prev = theta;
    theta = clamp(base + off, -1.2, 1.2);
    omega = (theta - prev) / Math.max(1e-4, dt);

    const dx = Math.sin(theta);
    const dy = Math.cos(theta);
    const cx = pivot.x + dx * cord;
    const cy = pivot.y + dy * cord;
    const ax = cx - dx * size * 0.66;
    const ay = cy - dy * size * 0.66;

    cordLine.setAttribute("x1", pivot.x.toFixed(1));
    cordLine.setAttribute("y1", pivot.y.toFixed(1));
    cordLine.setAttribute("x2", ax.toFixed(1));
    cordLine.setAttribute("y2", ay.toFixed(1));
    cordDot.setAttribute("cx", ax.toFixed(1));
    cordDot.setAttribute("cy", ay.toFixed(1));

    layerA.style.clipPath = halfPlane(dx, dy, true);
    layerQ.style.clipPath = halfPlane(dx, dy, false);

    // next question once the answer has fully covered the headline
    const sign = Math.sign(omega);
    if (sign < 0 && lastSign > 0 && theta > amp * 0.5 && !drag && audience.questions.length > 1) {
      qi = (qi + 1) % audience.questions.length;
      textQ.textContent = audience.questions[qi].text;
    }
    if (sign) lastSign = sign;

    const answering = theta > 0;
    const href = answering ? audience.answerHref : audience.questions[qi].href;
    if (href !== lastHref) {
      hit.setAttribute("href", href);
      lastHref = href;
    }
    hit.setAttribute("aria-label", answering ? audience.answer : audience.questions[qi].text);

    shadow.style.width = shadow.style.height = `${(size * 1.1).toFixed(1)}px`;
    shadow.style.transform = `translate(${(cx - size * 0.3).toFixed(1)}px, ${(cy - size * 0.12).toFixed(1)}px) rotate(${theta.toFixed(4)}rad)`;
    grab.style.width = grab.style.height = `${(size * 1.3).toFixed(1)}px`;
    grab.style.transform = `translate(${(cx - size * 0.65).toFixed(1)}px, ${(cy - size * 0.65).toFixed(1)}px)`;

    if (tile) {
      tile.render(cx, cy, theta, omega, size);
    } else {
      cssTile.style.width = cssTile.style.height = `${size.toFixed(1)}px`;
      cssTile.style.transform = `translate(${(cx - size / 2).toFixed(1)}px, ${(cy - size / 2).toFixed(1)}px) rotate(${theta.toFixed(4)}rad)`;
    }

    const settling = drag || Math.abs(off) > 1e-3 || Math.abs(offV) > 1e-3;
    if (!opts.reduced || settling) raf = requestAnimationFrame(frame);
  }

  const kick = () => {
    if (!raf && !destroyed && visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  /* ---------------------------------------------------------------- */
  /* grab & throw                                                      */
  /* ---------------------------------------------------------------- */

  const local = (e: PointerEvent) => {
    const rect = card.getBoundingClientRect();
    const s = cardScale();
    return { x: (e.clientX - rect.left) / s, y: (e.clientY - rect.top) / s };
  };
  const onDown = (e: PointerEvent) => {
    drag = { theta };
    samples.length = 0;
    grab.setPointerCapture(e.pointerId);
    root.classList.add("pd-dragging");
    kick();
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    const p = local(e);
    drag.theta = clamp(Math.atan2(p.x - pivot.x, p.y - pivot.y), -1.1, 1.1);
    samples.push({ t: performance.now(), a: drag.theta });
    if (samples.length > 6) samples.shift();
  };
  const onUp = () => {
    if (!drag) return;
    const n = samples.length;
    const v = n > 1 ? (samples[n - 1].a - samples[0].a) / Math.max(0.016, (samples[n - 1].t - samples[0].t) / 1000) : 0;
    drag = null;
    offV = clamp(v, -6, 6);
    root.classList.remove("pd-dragging");
    kick();
  };
  grab.addEventListener("pointerdown", onDown);
  grab.addEventListener("pointermove", onMove);
  grab.addEventListener("pointerup", onUp);
  grab.addEventListener("pointercancel", onUp);

  /* ---------------------------------------------------------------- */
  /* lifecycle                                                         */
  /* ---------------------------------------------------------------- */

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) kick();
  });
  io.observe(root);

  const ro = new ResizeObserver(() => {
    layout();
    kick();
  });
  ro.observe(card);

  const onFonts = () => {
    layout();
    kick();
  };
  document.fonts?.ready.then(onFonts);

  function applyAudience(a: Audience) {
    audience = a;
    qi = 0;
    textQ.textContent = a.questions[0].text;
    textA.textContent = a.answer;
    lastHref = "";
    phase = -Math.PI / 2; // swing back to the question side
    layout();
    kick();
  }

  applyAudience(audience);
  root.classList.add("pd-on");

  createTile(canvas).then((t) => {
    if (destroyed) {
      t?.dispose();
      return;
    }
    if (t) {
      tile = t;
      tile.resize(W, H);
      root.classList.add("pd-gl-on");
    }
    kick();
    requestAnimationFrame(() => opts.onTileReady?.());
  });

  return {
    setAudience: applyAudience,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      grab.removeEventListener("pointerdown", onDown);
      grab.removeEventListener("pointermove", onMove);
      grab.removeEventListener("pointerup", onUp);
      grab.removeEventListener("pointercancel", onUp);
      tile?.dispose();
      root.classList.remove("pd-on", "pd-gl-on");
    },
  };
}
