import { PHOTOS } from "./media";

/**
 * Homes on the runway (chapter 05) and the building types the crew builds
 * (chapter 04). Both read from this file, so they can never disagree.
 *
 * ⚠ PLACEHOLDER COMMERCIAL DATA — prices, unit mixes, plot sizes, payment
 * terms and which estate each photo belongs to are illustrative. Replace
 * with the current Paradise Abuja price list before launch. The only figure
 * taken from tprabj.com is the Life Camp plot offer "starting at ₦24.99M".
 */

export type TypeId = "apartment" | "terrace" | "semi" | "detached" | "plot";
export type Estate = "Life Camp I" | "Life Camp II" | "Katampe" | "Idu";

/** Mini site-plan drawn on each unit card (see runway/unit-thumb.tsx). */
export type UnitLayout =
  | "single"
  | "corner"
  | "park"
  | "mid"
  | "end"
  | "endcorner"
  | "left"
  | "right"
  | "leftbq"
  | "ground"
  | "middle"
  | "top"
  | "p300"
  | "p500"
  | "p1000";

export type Unit = {
  id: string;
  title: string;
  note: string;
  price: number;
  compareAt?: number;
  layout: UnitLayout;
  soldOut?: boolean;
};

export type Spot = { x: number; y: number; label: string };

export type Home = {
  id: string;
  /** One evocative word — rendered huge, like a lookbook look name. */
  name: string;
  type: TypeId;
  title: string;
  estate: Estate;
  beds: number;
  baths: number;
  /** Built area in m² (plot area for land). */
  area: number;
  line: string;
  /** Page tint while this home stands at the front of the runway. */
  tone: string;
  image: string;
  alt: string;
  /** object-position for the 4:3 plate crop. */
  focus: string;
  status?: string;
  /** Hotspots, in % of the visible plate. */
  spots: Spot[];
  units: Unit[];
};

export const TYPE_LABEL: Record<TypeId, string> = {
  apartment: "Apartment",
  terrace: "Terrace",
  semi: "Semi-detached",
  detached: "Detached",
  plot: "Plot",
};

export const HOMES: Home[] = [
  {
    id: "palm",
    name: "Palm",
    type: "detached",
    title: "4-bed fully detached duplex + BQ",
    estate: "Life Camp II",
    beds: 4,
    baths: 5,
    area: 340,
    line: "Four bedrooms behind a palm-fringed forecourt, with a BQ for family or staff.",
    tone: "#ebe1cd",
    image: PHOTOS.homePalm.src,
    alt: PHOTOS.homePalm.alt,
    focus: "70% 50%",
    spots: [
      { x: 72, y: 31, label: "Balcony off the master suite" },
      { x: 52, y: 69, label: "Orange-framed entrance" },
      { x: 31, y: 62, label: "Palm-fringed forecourt" },
    ],
    units: [
      { id: "palm-std", title: "Standard plot", note: "500 m² plot", price: 185_000_000, layout: "single" },
      { id: "palm-corner", title: "Corner plot", note: "560 m² plot", price: 198_000_000, layout: "corner" },
      { id: "palm-park", title: "Park-facing", note: "520 m² plot", price: 194_000_000, layout: "park", soldOut: true },
    ],
  },
  {
    id: "linea",
    name: "Linea",
    type: "terrace",
    title: "3-bed terrace duplex",
    estate: "Katampe",
    beds: 3,
    baths: 4,
    area: 180,
    line: "Three storeys of terrace living, a planted balcony on every floor and covered parking.",
    tone: "#e0e3e4",
    image: PHOTOS.homeLinea.src,
    alt: PHOTOS.homeLinea.alt,
    focus: "45% 50%",
    status: "Off-plan",
    spots: [
      { x: 37, y: 39, label: "Planted balcony, every floor" },
      { x: 65, y: 50, label: "Sun-shading louvres" },
      { x: 47, y: 83, label: "Covered parking" },
    ],
    units: [
      { id: "linea-mid", title: "Mid-terrace", note: "180 m² · 3 floors", price: 85_000_000, layout: "mid" },
      { id: "linea-end", title: "End-terrace", note: "195 m² · side garden", price: 92_000_000, layout: "end" },
      { id: "linea-corner", title: "Corner end", note: "205 m² · two frontages", price: 96_000_000, compareAt: 104_000_000, layout: "endcorner" },
    ],
  },
  {
    id: "ivory",
    name: "Ivory",
    type: "detached",
    title: "5-bed fully detached duplex + BQ",
    estate: "Life Camp I",
    beds: 5,
    baths: 6,
    area: 420,
    line: "Five bedrooms, a bay-windowed lounge and a balcony that catches the evening light.",
    tone: "#ebe6dc",
    image: PHOTOS.homeIvory.src,
    alt: PHOTOS.homeIvory.alt,
    focus: "60% 50%",
    spots: [
      { x: 74, y: 41, label: "West-facing balcony" },
      { x: 35, y: 51, label: "Bay-windowed lounge" },
      { x: 52, y: 69, label: "Double-height entrance" },
    ],
    units: [
      { id: "ivory-std", title: "Standard plot", note: "600 m² plot", price: 240_000_000, layout: "single" },
      { id: "ivory-corner", title: "Corner plot", note: "680 m² plot", price: 258_000_000, layout: "corner" },
      { id: "ivory-park", title: "Park-facing", note: "640 m² plot", price: 252_000_000, layout: "park" },
    ],
  },
  {
    id: "twin",
    name: "Twin",
    type: "semi",
    title: "4-bed semi-detached duplex",
    estate: "Life Camp I",
    beds: 4,
    baths: 5,
    area: 240,
    line: "Two mirror-image homes sharing one calm façade — and nothing else.",
    tone: "#eddac8",
    image: PHOTOS.homeTwin.src,
    alt: PHOTOS.homeTwin.alt,
    focus: "50% 50%",
    spots: [
      { x: 25, y: 54, label: "Recessed balcony, home A" },
      { x: 68, y: 53, label: "Recessed balcony, home B" },
      { x: 60, y: 81, label: "Private entrance per home" },
    ],
    units: [
      { id: "twin-left", title: "Left home", note: "240 m² · 4 bed", price: 125_000_000, layout: "left" },
      { id: "twin-right", title: "Right home", note: "240 m² · 4 bed", price: 125_000_000, layout: "right", soldOut: true },
      { id: "twin-bq", title: "Left home + BQ", note: "265 m² · 4 bed + BQ", price: 138_000_000, layout: "leftbq" },
    ],
  },
  {
    id: "ridge",
    name: "Ridge",
    type: "apartment",
    title: "2-bed apartment",
    estate: "Katampe",
    beds: 2,
    baths: 2,
    area: 110,
    line: "Two-bedroom apartments with a balcony each, set against the green ridge.",
    tone: "#dfe5d8",
    image: PHOTOS.homeRidge.src,
    alt: PHOTOS.homeRidge.alt,
    focus: "50% 70%",
    spots: [
      { x: 39, y: 67, label: "A balcony to every flat" },
      { x: 27, y: 20, label: "Green ridge views" },
      { x: 59, y: 90, label: "Estate road at the door" },
    ],
    units: [
      { id: "ridge-ground", title: "Ground floor", note: "110 m² · garden side", price: 45_000_000, layout: "ground" },
      { id: "ridge-middle", title: "Middle floor", note: "110 m² · balcony", price: 48_000_000, layout: "middle" },
      { id: "ridge-top", title: "Top floor", note: "110 m² · ridge views", price: 52_000_000, layout: "top" },
    ],
  },
  {
    id: "crest",
    name: "Crest",
    type: "detached",
    title: "4-bed corner duplex",
    estate: "Life Camp II",
    beds: 4,
    baths: 5,
    area: 320,
    line: "A corner duplex under a raked roof, with its own gate, fence and garden.",
    tone: "#e8d9d4",
    image: PHOTOS.homeCrest.src,
    alt: PHOTOS.homeCrest.alt,
    focus: "50% 50%",
    status: "Last units",
    spots: [
      { x: 41, y: 31, label: "Raked roof, double-height stair" },
      { x: 73, y: 49, label: "First-floor terrace" },
      { x: 56, y: 70, label: "Stone-clad entrance" },
    ],
    units: [
      { id: "crest-corner", title: "Corner plot", note: "450 m² plot", price: 172_000_000, layout: "corner" },
      { id: "crest-std", title: "Standard plot", note: "420 m² plot", price: 165_000_000, layout: "single" },
      { id: "crest-park", title: "Park-facing", note: "440 m² plot", price: 169_000_000, layout: "park", soldOut: true },
    ],
  },
  {
    id: "duet",
    name: "Duet",
    type: "semi",
    title: "3-bed semi-detached duplex",
    estate: "Idu",
    beds: 3,
    baths: 4,
    area: 210,
    line: "Three bedrooms, a private entrance and room for two cars at the door.",
    tone: "#e9dccf",
    image: PHOTOS.homeDuet.src,
    alt: PHOTOS.homeDuet.alt,
    focus: "50% 60%",
    spots: [
      { x: 24, y: 40, label: "Balcony over the entrance" },
      { x: 58, y: 65, label: "Planted entrance court" },
      { x: 67, y: 76, label: "Parking for two cars" },
    ],
    units: [
      { id: "duet-left", title: "Left home", note: "210 m² · 3 bed", price: 98_000_000, layout: "left" },
      { id: "duet-right", title: "Right home", note: "210 m² · 3 bed", price: 98_000_000, layout: "right" },
      { id: "duet-bq", title: "Left home + BQ", note: "228 m² · 3 bed + BQ", price: 106_000_000, layout: "leftbq" },
    ],
  },
  {
    id: "acre",
    name: "Acre",
    type: "plot",
    title: "Serviced plots",
    estate: "Life Camp I",
    beds: 0,
    baths: 0,
    area: 300,
    line: "Serviced plots on paved roads, beside finished streets — build your own Paradise.",
    tone: "#e4e2d0",
    image: PHOTOS.estateWide.src,
    alt: PHOTOS.estateWide.alt,
    focus: "50% 50%",
    status: "Hot offer",
    spots: [
      { x: 46, y: 55, label: "Finished streets next door" },
      { x: 30, y: 80, label: "Paved access roads" },
      { x: 13, y: 61, label: "Apartments within the estate" },
    ],
    units: [
      { id: "acre-300", title: "300 m² plot", note: "Terrace or semi", price: 24_990_000, layout: "p300" },
      { id: "acre-500", title: "500 m² plot", note: "Detached duplex", price: 39_900_000, layout: "p500" },
      { id: "acre-1000", title: "1,000 m² plot", note: "Mansion or pair", price: 75_000_000, layout: "p1000" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Payment plans (illustrative — confirm terms with sales)             */
/* ------------------------------------------------------------------ */

export const PLANS = [
  { id: "outright", label: "Outright", months: 0, deposit: 1 },
  { id: "m12", label: "12-month plan", months: 12, deposit: 0.3 },
  { id: "m18", label: "18-month plan", months: 18, deposit: 0.25 },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export function planBreakdown(price: number, planId: PlanId) {
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
  if (!plan.months) return { deposit: price, monthly: 0, months: 0 };
  const deposit = Math.round(price * plan.deposit);
  return {
    deposit,
    monthly: Math.round((price - deposit) / plan.months),
    months: plan.months,
  };
}

/* ------------------------------------------------------------------ */
/* Formatting — manual, so server and client always print the same    */
/* ------------------------------------------------------------------ */

const group = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const naira = (n: number) => `₦${group(n)}`;

export function nairaShort(n: number) {
  const trim = (v: number) => v.toFixed(2).replace(/\.?0+$/, "");
  if (n >= 1e9) return `₦${trim(n / 1e9)}B`;
  if (n >= 1e6) return `₦${trim(n / 1e6)}M`;
  return naira(n);
}

export const fromPrice = (h: Home) => Math.min(...h.units.map((u) => u.price));

/* ------------------------------------------------------------------ */
/* Building types — summaries derived from the homes above             */
/* ------------------------------------------------------------------ */

export type BuildingType = {
  id: TypeId;
  no: string;
  name: string;
  label: string;
  blurb: string;
  image: string;
  alt: string;
};

export const BUILDING_TYPES: BuildingType[] = [
  {
    id: "apartment",
    no: "01",
    name: "Apartments",
    label: "Flats over four floors",
    blurb: "Ground to top floor, each flat with its own balcony and the ridge behind it.",
    image: PHOTOS.homeRidge.src,
    alt: PHOTOS.homeRidge.alt,
  },
  {
    id: "terrace",
    no: "02",
    name: "Terraces",
    label: "Three-storey terrace duplexes",
    blurb: "A planted balcony on every floor, louvres for the sun, parking under cover.",
    image: PHOTOS.homeLinea.src,
    alt: PHOTOS.homeLinea.alt,
  },
  {
    id: "semi",
    no: "03",
    name: "Semi-detached",
    label: "Paired duplexes",
    blurb: "Two mirror-image homes behind one façade, each with its own door and drive.",
    image: PHOTOS.homeTwin.src,
    alt: PHOTOS.homeTwin.alt,
  },
  {
    id: "detached",
    no: "04",
    name: "Detached",
    label: "Fully detached duplexes + BQ",
    blurb: "Four and five bedrooms on their own plot, with a BQ for family or staff.",
    image: PHOTOS.homeCrest.src,
    alt: PHOTOS.homeCrest.alt,
  },
  {
    id: "plot",
    no: "05",
    name: "Plots",
    label: "Serviced land",
    blurb: "Paved roads and finished neighbours — the land is ready when you are.",
    image: PHOTOS.terracesAerial.src,
    alt: PHOTOS.terracesAerial.alt,
  },
];

const range = (vals: number[], unit = "") => {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const f = (v: number) => group(v);
  return lo === hi ? `${f(lo)}${unit}` : `${f(lo)}–${f(hi)}${unit}`;
};

export function typeStats(id: TypeId) {
  const homes = HOMES.filter((h) => h.type === id);
  const prices = homes.map(fromPrice);
  const areas =
    id === "plot"
      ? homes.flatMap((h) => h.units.map((u) => Number(u.title.replace(/[^\d]/g, "")) || h.area))
      : homes.map((h) => h.area);
  return {
    homes,
    from: Math.min(...prices),
    beds: id === "plot" ? "—" : range(homes.map((h) => h.beds)),
    baths: id === "plot" ? "—" : range(homes.map((h) => h.baths)),
    area: range(areas, " m²"),
    estates: Array.from(new Set(homes.map((h) => h.estate))),
    units: homes.reduce((n, h) => n + h.units.filter((u) => !u.soldOut).length, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Runway filters                                                      */
/* ------------------------------------------------------------------ */

export type Filters = {
  estate: Estate | "any";
  type: TypeId | "any";
  beds: "any" | "2" | "3" | "4" | "5";
  budget: "any" | "lt50" | "50-100" | "100-200" | "200+";
};

export const DEFAULT_FILTERS: Filters = { estate: "any", type: "any", beds: "any", budget: "any" };

export const FILTER_OPTIONS = {
  estate: [
    { value: "any", label: "All estates" },
    { value: "Life Camp I", label: "Life Camp I" },
    { value: "Life Camp II", label: "Life Camp II" },
    { value: "Katampe", label: "Katampe" },
    { value: "Idu", label: "Idu" },
  ],
  type: [
    { value: "any", label: "Any type" },
    { value: "apartment", label: "Apartment" },
    { value: "terrace", label: "Terrace" },
    { value: "semi", label: "Semi-detached" },
    { value: "detached", label: "Detached" },
    { value: "plot", label: "Plot" },
  ],
  beds: [
    { value: "any", label: "Any size" },
    { value: "2", label: "2 bed" },
    { value: "3", label: "3 bed" },
    { value: "4", label: "4 bed" },
    { value: "5", label: "5+ bed" },
  ],
  budget: [
    { value: "any", label: "Any budget" },
    { value: "lt50", label: "Under ₦50M" },
    { value: "50-100", label: "₦50M – ₦100M" },
    { value: "100-200", label: "₦100M – ₦200M" },
    { value: "200+", label: "₦200M +" },
  ],
} as const;

export function matches(h: Home, f: Filters) {
  if (f.estate !== "any" && h.estate !== f.estate) return false;
  if (f.type !== "any" && h.type !== f.type) return false;
  if (f.beds !== "any") {
    const b = Number(f.beds);
    if (b === 5 ? h.beds < 5 : h.beds !== b) return false;
  }
  if (f.budget !== "any") {
    const p = fromPrice(h);
    if (f.budget === "lt50" && !(p < 50e6)) return false;
    if (f.budget === "50-100" && !(p >= 50e6 && p < 100e6)) return false;
    if (f.budget === "100-200" && !(p >= 100e6 && p < 200e6)) return false;
    if (f.budget === "200+" && !(p >= 200e6)) return false;
  }
  return true;
}
