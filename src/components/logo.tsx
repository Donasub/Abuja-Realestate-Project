import { MARK } from "@/content/brand";

type Tone = "brand" | "light" | "on-red";

const FILLS: Record<Tone, [string, string]> = {
  brand: ["var(--graphite)", "var(--red)"], // on paper
  light: ["var(--paper)", "#e3261b"], // on ink — red lifted for contrast
  "on-red": ["var(--paper)", "var(--ink)"], // on the red field
};

export function Mark({ tone = "brand", className }: { tone?: Tone; className?: string }) {
  const [a, b] = FILLS[tone];
  return (
    <svg viewBox={MARK.viewBox} className={className} aria-hidden="true" focusable="false">
      <polygon points={MARK.graphite} fill={a} />
      <polygon points={MARK.red} fill={b} />
    </svg>
  );
}

export function Logo({
  tone = "brand",
  className = "",
}: {
  tone?: Tone;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark tone={tone} className="h-[30px] w-auto shrink-0" />
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className="font-display text-[18px] font-semibold tracking-[-0.025em] [font-variation-settings:'wdth'_92]">
          The Paradise
        </span>
        <span className="mt-[5px] pl-px text-[8px] font-semibold uppercase tracking-[0.68em] opacity-75">
          Abuja
        </span>
      </span>
    </span>
  );
}
