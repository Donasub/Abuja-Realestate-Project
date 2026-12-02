import type { UnitLayout } from "@/content/homes";

/**
 * A tiny site plan for each unit card — where this home sits in its row,
 * block or street — with the unit itself filled in Paradise red.
 */
const INK = "currentColor";
const RED = "var(--red)";

function Road({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />;
}

function Box({ x, y, w, h, on }: { x: number; y: number; w: number; h: number; on?: boolean }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx="1.5"
      fill={on ? RED : "none"}
      stroke={on ? RED : INK}
      strokeWidth="1.2"
      opacity={on ? 1 : 0.55}
    />
  );
}

function Tree({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth="1" opacity="0.4" />;
}

export function UnitThumb({ layout }: { layout: UnitLayout }) {
  let body: React.ReactNode;
  switch (layout) {
    case "single":
    case "corner":
    case "park": {
      body = (
        <>
          <Road d="M4 76H80" />
          {layout === "corner" && <Road d="M76 4V80" />}
          {layout === "park" && (
            <>
              <Tree x={22} y={11} />
              <Tree x={42} y={9} r={5} />
              <Tree x={62} y={12} />
            </>
          )}
          <rect x="16" y="22" width="48" height="46" rx="2" fill="none" stroke={INK} strokeWidth="1" opacity="0.4" />
          <Box x={26} y={32} w={28} h={24} on />
          <Box x={56} y={58} w={7} h={8} />
        </>
      );
      break;
    }
    case "mid":
    case "end":
    case "endcorner": {
      const on = layout === "mid" ? 1 : 3;
      body = (
        <>
          <Road d="M4 70H80" />
          {layout === "endcorner" && <Road d="M78 6V80" />}
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} x={8 + i * 16} y={24} w={15} h={34} on={i === on} />
          ))}
          <Tree x={18} y={12} />
        </>
      );
      break;
    }
    case "left":
    case "right":
    case "leftbq": {
      body = (
        <>
          <Road d="M4 72H80" />
          <Box x={16} y={26} w={25} h={34} on={layout !== "right"} />
          <Box x={43} y={26} w={25} h={34} on={layout === "right"} />
          {layout === "leftbq" && <Box x={18} y={10} w={14} h={10} on />}
          <Tree x={74} y={14} />
        </>
      );
      break;
    }
    case "ground":
    case "middle":
    case "top": {
      const lit = layout === "ground" ? [3] : layout === "middle" ? [1, 2] : [0];
      body = (
        <>
          <Road d="M4 78H80" />
          {[0, 1, 2, 3].map((f) => (
            <g key={f}>
              <Box x={18} y={12 + f * 15} w={22} h={13} on={lit.includes(f)} />
              <Box x={44} y={12 + f * 15} w={22} h={13} />
            </g>
          ))}
        </>
      );
      break;
    }
    case "p300":
    case "p500":
    case "p1000": {
      body = (
        <>
          <Road d="M4 78H80" />
          <Road d="M42 4V72" />
          <Box x={8} y={10} w={30} h={18} on={layout === "p300"} />
          <Box x={8} y={32} w={30} h={36} on={layout === "p500"} />
          <Box x={46} y={10} w={30} h={58} on={layout === "p1000"} />
        </>
      );
      break;
    }
  }
  return (
    <svg viewBox="0 0 84 84" className="h-full w-full" aria-hidden="true">
      {body}
    </svg>
  );
}
