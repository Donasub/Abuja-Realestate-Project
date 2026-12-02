import gsap from "gsap";

/**
 * The crew build engine.
 *
 * Any element inside the scene marked `data-b` is built by the crew, in
 * `data-o` order:
 *   type  — glyphs (.ch) appear one by one, the cursor riding the caret
 *   scan  — a scanline sweeps the image in, top to bottom
 *   draw  — SVG strokes ([data-s], pathLength=1) are traced, labels ([data-t]) fade in
 *   count — [data-n] counts up from 0 (data-prefix / data-suffix / data-dec)
 *   line  — scales in from the left
 *   fade  — everything else: dropped in with a click
 *
 * Three acts: the crew gathers and lays blueprint guides; each frame is
 * sketched as a labelled box dragged corner to corner; then every frame is
 * filled. Guides, crosshairs and boxes are removed when the build is done.
 */

export type BuildOptions = {
  agents: HTMLElement[];
  status?: HTMLElement | null;
  layers: number;
  every?: number;
  fillEvery?: number;
  onDone?: () => void;
};

type Rect = { x: number; y: number; w: number; h: number };

/** Deterministic scatter, so every replay choreographs the same way. */
const rand = (i: number, k = 1) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function buildItems(scene: HTMLElement) {
  return Array.from(scene.querySelectorAll<HTMLElement>("[data-b]"))
    .map((el, i) => ({ el, o: el.dataset.o ? Number(el.dataset.o) : 1000 + i }))
    .sort((a, b) => a.o - b.o)
    .map((x) => x.el);
}

/** Show an element in its finished state (hidden panels, reduced motion, interrupted builds). */
function finish(el: HTMLElement) {
  switch (el.dataset.b) {
    case "type":
      gsap.set(el.querySelectorAll(".ch"), { opacity: 1 });
      break;
    case "scan":
      gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" });
      break;
    case "draw":
      gsap.set(el.querySelectorAll("[data-s]"), { strokeDashoffset: 0 });
      gsap.set(el.querySelectorAll("[data-t]"), { opacity: 1 });
      break;
    case "line":
      gsap.set(el, { scaleX: 1 });
      break;
    default:
      gsap.set(el, { opacity: 1 });
  }
}

/** Finish every element at once. */
export function reveal(scene: HTMLElement) {
  buildItems(scene).forEach(finish);
}

/** Hide everything the crew is about to build. */
export function prepare(scene: HTMLElement) {
  for (const el of buildItems(scene)) {
    switch (el.dataset.b) {
      case "type":
        gsap.set(el.querySelectorAll(".ch"), { opacity: 0 });
        break;
      case "scan":
        gsap.set(el, { clipPath: "inset(0% 0% 100% 0%)" });
        break;
      case "draw":
        gsap.set(el.querySelectorAll("[data-s]"), { strokeDashoffset: 1 });
        gsap.set(el.querySelectorAll("[data-t]"), { opacity: 0 });
        break;
      case "line":
        gsap.set(el, { scaleX: 0, transformOrigin: "0% 50%" });
        break;
      default:
        gsap.set(el, { opacity: 0 });
    }
  }
}

export function buildScene(scene: HTMLElement, opts: BuildOptions) {
  const origin = scene.getBoundingClientRect();
  const W = origin.width;
  const H = origin.height;
  const rel = (el: Element): Rect => {
    const r = el.getBoundingClientRect();
    return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
  };

  // anything not on screen at this breakpoint (e.g. side panels on mobile)
  // is simply finished — the crew only builds what you can see
  const els: HTMLElement[] = [];
  const rects: Rect[] = [];
  for (const el of buildItems(scene)) {
    const r = rel(el);
    if (r.w < 1 || r.h < 1) finish(el);
    else {
      els.push(el);
      rects.push(r);
    }
  }

  // blueprint layer
  const layer = document.createElement("div");
  layer.className = "cr-bp";
  layer.setAttribute("aria-hidden", "true");
  scene.appendChild(layer);
  const make = (cls: string, html = "") => {
    const d = document.createElement("div");
    d.className = cls;
    d.innerHTML = html;
    layer.appendChild(d);
    return d;
  };

  const dedupe = (vals: number[]) =>
    vals
      .map(Math.round)
      .sort((a, b) => a - b)
      .filter((v, i, arr) => i === 0 || v - arr[i - 1] > 24);
  const ys = dedupe(rects.flatMap((r) => [r.y, r.y + r.h]))
    .filter((v) => v > 8 && v < H - 8)
    .slice(0, 12);
  const xs = dedupe(rects.flatMap((r) => [r.x, r.x + r.w]))
    .filter((v) => v > 8 && v < W - 8)
    .slice(0, 12);

  const hGuides = ys.map((y) => {
    const g = make("cr-guide cr-guide--h");
    gsap.set(g, { y, scaleX: 0, transformOrigin: "0% 50%" });
    return g;
  });
  const vGuides = xs.map((x) => {
    const g = make("cr-guide cr-guide--v");
    gsap.set(g, { x, scaleY: 0, transformOrigin: "50% 0%" });
    return g;
  });
  const crosses = xs
    .flatMap((x, i) => ys.filter((_, j) => (i + j) % 3 === 0).map((y) => ({ x, y })))
    .slice(0, 16)
    .map((p) => {
      const c = make("cr-cross", "+");
      gsap.set(c, { x: p.x, y: p.y, opacity: 0, scale: 0.4 });
      return c;
    });
  const boxes = els.map((el, i) => {
    const r = rects[i];
    const label = `${el.dataset.label ?? el.dataset.b} · ${Math.round(r.w)}×${Math.round(r.h)}`;
    const b = make("cr-sk", `<span>${label}</span>`);
    gsap.set(b, { x: r.x, y: r.y, width: r.w, height: r.h, opacity: 0 });
    return b;
  });
  const scanline = make("cr-scanline");
  gsap.set(scanline, { opacity: 0 });

  const agents = opts.agents;
  const N = agents.length;
  const home = (i: number) => {
    const a = rand(i) * Math.PI * 2;
    return { x: W / 2 + Math.cos(a) * W * 0.75, y: H / 2 + Math.sin(a) * H * 0.85 };
  };
  agents.forEach((a, i) => gsap.set(a, { ...home(i), opacity: 1 }));

  const tl = gsap.timeline({
    onComplete: () => {
      layer.remove();
      opts.onDone?.();
    },
  });

  const go = (i: number, p: { x: number; y: number }, at: number, dur = 0.55, ease = "power3.inOut") => {
    tl.to(agents[i], { x: p.x, duration: dur, ease: "power2.inOut" }, at);
    tl.to(agents[i], { y: p.y, duration: dur, ease }, at);
  };
  const tap = (i: number, at: number) => {
    const ripple = agents[i].querySelector(".cr-ripple");
    if (ripple) tl.fromTo(ripple, { scale: 0.2, opacity: 0.7 }, { scale: 1, opacity: 0, duration: 0.5, ease: "power2.out" }, at);
  };

  const status = opts.status ?? null;
  const statusText = status?.querySelector<HTMLElement>(".cr-st-text");
  const statusBar = status?.querySelector<HTMLElement>(".cr-st-bar b");
  const say = (s: string) => {
    if (statusText) statusText.textContent = s;
  };
  const total = opts.layers;
  const every = opts.every ?? 0.05;
  const fillEvery = opts.fillEvery ?? 0.1;

  // act I — the crew gathers on site and lays out the grid
  if (status) {
    tl.call(() => {
      status.classList.remove("ok");
      say("Surveying the site…");
    }, undefined, 0);
    tl.fromTo(status, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0);
  }
  agents.forEach((_, i) =>
    go(i, { x: W / 2 + (rand(i, 2) - 0.5) * 180, y: H * 0.46 + (rand(i, 3) - 0.5) * 130 }, 0.25 * rand(i, 4), 0.75, "power3.out"),
  );
  const P = 0.95;
  const D = P + 0.6 + Math.min(els.length, 14) * every;

  const meter = { v: 0 };
  tl.to(
    meter,
    {
      v: total,
      duration: D - P + els.length * fillEvery + 0.5,
      ease: "power1.inOut",
      onUpdate: () => {
        say(`${N} crew · ${Math.round(meter.v)}/${total} layers`);
        if (statusBar) statusBar.style.transform = `scaleX(${meter.v / total})`;
      },
    },
    P,
  );
  tl.to(hGuides, { scaleX: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, P);
  tl.to(vGuides, { scaleY: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, P + 0.08);
  tl.to(crosses, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.025, ease: "back.out(3)" }, P + 0.4);

  // act II — every frame is sketched: a box dragged corner to corner
  els.forEach((_, i) => {
    const a = i % N;
    const r = rects[i];
    const at = P + i * every;
    go(a, { x: r.x, y: r.y }, at, 0.45);
    tl.fromTo(
      boxes[i],
      { opacity: 1, clipPath: "inset(0% 100% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.38, ease: "power2.inOut" },
      at + 0.45,
    );
    go(a, { x: r.x + r.w, y: r.y + r.h }, at + 0.45, 0.38, "power2.inOut");
  });
  // the spare crew wait on the crosshairs
  for (let i = els.length; i < N && crosses.length; i++) {
    const c = crosses[i % crosses.length];
    go(
      i,
      { x: Number(gsap.getProperty(c, "x")) + 6, y: Number(gsap.getProperty(c, "y")) + 6 },
      P + 0.2 + (i - els.length) * 0.04,
      0.6,
    );
  }

  // act III — every frame is filled
  let lastEnd = D;
  els.forEach((el, i) => {
    const a = (i + Math.ceil(N / 2)) % N;
    const r = rects[i];
    const at = D + i * fillEvery;
    const before = Math.max(0, at - 0.4);

    switch (el.dataset.b) {
      case "type": {
        const chars = Array.from(el.querySelectorAll<HTMLElement>(".ch")).map((c) => ({ c, b: rel(c) }));
        if (!chars.length) break;
        const step = Math.min(0.045, 0.55 / chars.length);
        go(a, { x: chars[0].b.x, y: chars[0].b.y + chars[0].b.h * 0.8 }, before, 0.4);
        chars.forEach(({ c, b }, k) => {
          tl.set(c, { opacity: 1 }, at + k * step);
          tl.set(agents[a], { x: b.x + b.w + 2, y: b.y + b.h * 0.8 }, at + k * step);
        });
        tl.to(boxes[i], { opacity: 0, duration: 0.3 }, at + chars.length * step);
        lastEnd = Math.max(lastEnd, at + chars.length * step + 0.3);
        break;
      }
      case "scan": {
        go(a, { x: r.x + r.w / 2, y: r.y }, before, 0.4);
        tl.set(scanline, { x: r.x - r.w * 0.04, y: r.y, width: r.w * 1.08, opacity: 1 }, at);
        tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" }, at);
        tl.to(scanline, { y: r.y + r.h, duration: 1, ease: "power2.inOut" }, at);
        go(a, { x: r.x + r.w / 2, y: r.y + r.h * 0.92 }, at, 1, "power2.inOut");
        tl.to(scanline, { opacity: 0, duration: 0.25 }, at + 1);
        tl.to(boxes[i], { opacity: 0, duration: 0.4 }, at + 0.7);
        lastEnd = Math.max(lastEnd, at + 1.25);
        break;
      }
      case "draw": {
        const strokes = el.querySelectorAll("[data-s]");
        const labels = el.querySelectorAll("[data-t]");
        go(a, { x: r.x + r.w * 0.05, y: r.y + r.h * 0.8 }, before, 0.4);
        tl.to(
          strokes,
          { strokeDashoffset: 0, duration: 0.7, stagger: 0.5 / Math.max(1, strokes.length), ease: "power2.inOut" },
          at,
        );
        go(a, { x: r.x + r.w * 0.95, y: r.y + r.h * 0.25 }, at, 1.1, "sine.inOut");
        tl.to(labels, { opacity: 1, duration: 0.3 }, at + 0.9);
        tl.to(boxes[i], { opacity: 0, duration: 0.4 }, at + 0.8);
        lastEnd = Math.max(lastEnd, at + 1.2);
        break;
      }
      case "count": {
        const n = el.matches("[data-n]") ? el : el.querySelector<HTMLElement>("[data-n]");
        go(a, { x: r.x + r.w, y: r.y + r.h * 0.4 }, before, 0.4);
        tap(a, at);
        tl.to(el, { opacity: 1, duration: 0.3 }, at);
        if (n) {
          const end = Number(n.dataset.n);
          const dec = Number(n.dataset.dec ?? 0);
          const v = { v: 0 };
          tl.to(
            v,
            {
              v: end,
              duration: 0.9,
              ease: "power2.out",
              onUpdate: () => {
                n.textContent = `${n.dataset.prefix ?? ""}${v.v.toFixed(dec)}${n.dataset.suffix ?? ""}`;
              },
            },
            at,
          );
        }
        tl.to(boxes[i], { opacity: 0, duration: 0.3 }, at + 0.3);
        lastEnd = Math.max(lastEnd, at + 0.9);
        break;
      }
      case "line": {
        go(a, { x: r.x, y: r.y }, before, 0.4);
        tl.to(el, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, at);
        go(a, { x: r.x + r.w, y: r.y }, at, 0.6, "power2.inOut");
        tl.to(boxes[i], { opacity: 0, duration: 0.3 }, at + 0.3);
        lastEnd = Math.max(lastEnd, at + 0.6);
        break;
      }
      default: {
        go(a, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, before, 0.4);
        tap(a, at);
        tl.fromTo(
          el,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" },
          at,
        );
        tl.to(boxes[i], { opacity: 0, duration: 0.3 }, at + 0.2);
        lastEnd = Math.max(lastEnd, at + 0.5);
      }
    }
  });

  // curtain — strike the site
  const T = Math.max(D + els.length * fillEvery + 0.35, lastEnd + 0.1);
  tl.to([...hGuides, ...vGuides], { opacity: 0, duration: 0.5, stagger: 0.015 }, T);
  tl.to(crosses, { opacity: 0, scale: 0.4, duration: 0.3, stagger: 0.012 }, T);
  agents.forEach((_, i) => go(i, home(i + 7), T + 0.05 + 0.25 * rand(i, 5), 0.7, "power2.in"));
  if (status) {
    tl.call(
      () => {
        say(`Built in ${(T + 0.3).toFixed(1)}s · ${total} layers`);
        if (statusBar) statusBar.style.transform = "scaleX(1)";
        status.classList.add("ok");
      },
      undefined,
      T + 0.15,
    );
    tl.to(status, { opacity: 0, y: 12, duration: 0.45 }, T + 1.6);
  }
  tl.to({}, { duration: 0.1 }, T + 1.7);

  return { tl, layer };
}
