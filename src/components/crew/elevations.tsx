import type { TypeId } from "@/content/homes";

/**
 * Front elevations, one per building type, drawn as single-weight line work
 * the crew traces stroke by stroke (each path has pathLength=1, so a dash
 * offset of 1 → 0 draws it). `a` marks the Paradise-red accent strokes.
 */
type Stroke = { d: string; a?: boolean };
type Label = { x: number; y: number; t: string; rotate?: number };

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

function apartment(): { s: Stroke[]; l: Label[] } {
  const floors = [52, 88, 124, 160];
  const s: Stroke[] = [
    { d: "M14 186H306", a: true },
    { d: "M64 186V44H256V186" },
    { d: "M56 44H264V36H56Z" },
    { d: "M64 80H256M64 116H256M64 152H256" },
    { d: "M148 186V44M172 186V44" },
  ];
  floors.forEach((y) => {
    s.push({ d: [rect(76, y, 22, 20), rect(104, y, 22, 20), rect(196, y, 22, 20), rect(224, y, 22, 20)].join("") });
    s.push({ d: `M72 ${y + 23}H130M190 ${y + 23}H250`, a: y === 124 });
  });
  s.push({ d: "M152 186V166H168V186" });
  return { s, l: [{ x: 160, y: 30, t: "4 FLOORS · 2-BED FLATS" }] };
}

function terrace(): { s: Stroke[]; l: Label[] } {
  const s: Stroke[] = [
    { d: "M14 186H306", a: true },
    { d: "M46 186V58H274V186" },
    { d: "M40 58H280V50H40Z" },
    { d: "M122 186V58M198 186V58" },
    { d: "M46 144H274M46 102H274" },
  ];
  [46, 122, 198].forEach((x, i) => {
    s.push({ d: `M${x + 10} 186V160H${x + 26}V186` });
    s.push({ d: rect(x + 38, 152, 28, 22) });
    s.push({ d: rect(x + 8, 110, 44, 26) });
    s.push({ d: `M${x + 6} 139H${x + 54}`, a: i === 1 });
    s.push({ d: rect(x + 40, 66, 28, 28) });
    s.push({ d: `M${x + 62} 102V58M${x + 66} 102V58` });
  });
  return { s, l: [{ x: 160, y: 40, t: "3 STOREYS · TERRACE OF 3" }] };
}

function semi(): { s: Stroke[]; l: Label[] } {
  const s: Stroke[] = [
    { d: "M14 186H306", a: true },
    { d: "M40 98L96 52H224L280 98Z" },
    { d: "M52 186V98M268 186V98" },
    { d: "M160 186V98", a: true },
    { d: "M52 142H268" },
    // home A
    { d: "M70 186V156H88V186" },
    { d: rect(104, 156, 36, 20) },
    { d: rect(68, 104, 44, 30) },
    { d: "M64 137H116" },
    { d: rect(124, 106, 24, 24) },
    // home B (mirrored)
    { d: "M232 186V156H250V186" },
    { d: rect(180, 156, 36, 20) },
    { d: rect(208, 104, 44, 30) },
    { d: "M204 137H256" },
    { d: rect(172, 106, 24, 24) },
  ];
  return { s, l: [{ x: 160, y: 42, t: "HOME A  |  HOME B" }] };
}

function detached(): { s: Stroke[]; l: Label[] } {
  const s: Stroke[] = [
    { d: "M14 186H306", a: true },
    { d: "M70 186V72M206 186V100" },
    { d: "M58 70L218 102L218 108L58 76Z", a: true },
    { d: "M70 138H206" },
    { d: "M84 186V96H124V186M80 96H128" },
    { d: rect(92, 106, 24, 22) },
    { d: rect(92, 150, 24, 24) },
    { d: "M146 186V152H166V186M140 150H172" },
    { d: rect(150, 110, 40, 20) },
    { d: "M146 132H194" },
    { d: "M206 186V124H268V186" },
    { d: "M206 120H298M292 120V186" },
    { d: rect(220, 142, 30, 22) },
  ];
  return { s, l: [{ x: 120, y: 54, t: "DUPLEX + BQ" }] };
}

function plot(): { s: Stroke[]; l: Label[] } {
  const beacon = (x: number, y: number) => `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`;
  const s: Stroke[] = [
    { d: "M20 184H300" },
    { d: "M40 192H62M84 192H106M128 192H150M172 192H194M216 192H238M260 192H282" },
    { d: "M70 166V48H250V166Z", a: true },
    { d: [beacon(70, 48), beacon(250, 48), beacon(250, 166), beacon(70, 166)].join("") },
    { d: "M70 32H250M70 27V37M250 27V37" },
    { d: "M50 48V166M45 48H55M45 166H55" },
    { d: "M90 66H230V148H90Z" },
    { d: "M106 92a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M206 124a12 12 0 1 0 24 0a12 12 0 1 0 -24 0" },
    { d: "M284 64L290 46L296 64M290 46V72" },
  ];
  return {
    s,
    l: [
      { x: 160, y: 24, t: "20.0 m" },
      { x: 38, y: 107, t: "25.0 m", rotate: -90 },
      { x: 290, y: 40, t: "N" },
      { x: 160, y: 110, t: "500 m²" },
    ],
  };
}

const DRAWINGS: Record<TypeId, () => { s: Stroke[]; l: Label[] }> = {
  apartment,
  terrace,
  semi,
  detached,
  plot,
};

export function Elevation({
  type,
  className = "",
  order,
}: {
  type: TypeId;
  className?: string;
  /** Build order for the crew engine; omit to render a static drawing. */
  order?: number;
}) {
  const { s, l } = DRAWINGS[type]();
  return (
    <svg
      viewBox="0 0 320 200"
      className={`cr-elev ${className}`}
      aria-hidden="true"
      {...(order !== undefined ? { "data-b": "draw", "data-o": order, "data-label": "Vector · elevation" } : {})}
    >
      {s.map((p, i) => (
        <path key={i} d={p.d} pathLength={1} data-s="" className={p.a ? "acc" : undefined} />
      ))}
      {l.map((t, i) => (
        <text
          key={i}
          x={t.x}
          y={t.y}
          textAnchor="middle"
          data-t=""
          transform={t.rotate ? `rotate(${t.rotate} ${t.x} ${t.y})` : undefined}
        >
          {t.t}
        </text>
      ))}
    </svg>
  );
}
