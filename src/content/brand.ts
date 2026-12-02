/**
 * The Paradise mark, traced from the official logo
 * (tprabj.com/wp-content/uploads/2021/11/logo-removebg-preview…png):
 * a graphite spiral of two nested roofs and left walls, interlocking with
 * a red spiral of right walls and floors along parallel diagonal cuts.
 *
 * Swap in the official vector logo when the brand team supplies it.
 */
export const MARK = {
  viewBox: "0 0 66 77",
  width: 66,
  height: 77,
  graphite:
    "31.5,1.5 63,25.5 56.5,29.5 32,11.5 9,30 9,49 16,49 16,33 31.5,20.5 48,33 40.5,37.5 32,30.5 24.5,36.5 24.5,46 5,57 1,57 1,27",
  red: "65,29 65,76 18,76 18,61 7,61 26,51 26,53 42,53 42,42.5 49.5,38.5 49.5,61 26,61 26,68 57,68 57,33",
} as const;

export const BRAND = {
  graphite: "#606060",
  red: "#ba0000",
  redDeep: "#8c0000",
  ink: "#121110",
  paper: "#f4f1ea",
} as const;

/** Polygon point string → flat [x, y][] list (for canvas drawing). */
export function markPoints(poly: string): [number, number][] {
  return poly
    .trim()
    .split(/\s+/)
    .map((p) => p.split(",").map(Number) as [number, number]);
}
