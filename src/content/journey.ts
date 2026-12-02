import { PHOTOS } from "./media";

/**
 * Copy for chapters 02 (the tour) and 03 (blueprint to keys).
 * Claims are drawn from tprabj.com; timings marked VERIFY are illustrative.
 */

export const TESTIMONIAL = {
  quote: "My home is in a very excellent location. The neighbourhood is safe and calm.",
  who: "Hamzat W.",
  role: "Paradise homeowner",
  eyebrow: "Life Camp — in their words",
  image: PHOTOS.streetPalms,
};

export const ESTATE_STATS = [
  ["1,500+", "Homes delivered"],
  ["4", "Estates"],
  ["12–18", "Month plans"],
  ["2018", "Building since"],
] as const;

export const ESTATE_SPACES = [
  {
    no: "01",
    name: "The Gate",
    img: PHOTOS.estateGate,
    copy: "One guarded way in, a gatehouse and a boulevard. The estate introduces itself long before your front door does.",
    dims: "Gated, guarded entry",
  },
  {
    no: "02",
    name: "The Streets",
    img: PHOTOS.streetPanorama,
    copy: "Paved roads, kerbs and street lights go in first — so you move into a finished neighbourhood, never a building site.",
    dims: "Paved roads · street lighting",
  },
  {
    no: "03",
    name: "The Homes",
    img: PHOTOS.homePalm,
    copy: "White render, warm colour and generous glass: one calm architectural language from the first street to the last.",
    dims: "Apartments · terraces · duplexes",
  },
  {
    no: "04",
    name: "The Finish",
    img: PHOTOS.homeLinea,
    copy: "Choose your tiles, kitchen, fittings and colours. Every Paradise home is finished to your taste, not ours.",
    dims: "Finish to your taste",
  },
  {
    no: "05",
    name: "The Neighbourhood",
    img: PHOTOS.estateRidge,
    copy: "Green ridges and open sky around you, the life of the city a short drive away. We build the roads and landscape too.",
    dims: "Life Camp · Katampe · Idu",
  },
  {
    no: "06",
    name: "The Community",
    img: PHOTOS.estateCourt,
    copy: "More than 1,500 homes handed over since 2018 — and neighbours who came looking for the same quiet you did.",
    dims: "1,500+ homes delivered",
  },
] as const;

export const BUILD_STAGES = [
  {
    at: [0.06, 0.3],
    code: "Fig. 01",
    scale: "1:100",
    name: "The Plan",
    line: "Lines on paper — orientation, sun and layout agreed with you at our office.",
  },
  {
    at: [0.36, 0.6],
    code: "Fig. 02",
    scale: "1:20",
    name: "The Model",
    line: "The idea gets a body — structure, roof and glass proven before a block is laid.",
  },
  {
    at: [0.66, 0.86],
    code: "Fig. 03",
    scale: "1:1",
    name: "Built",
    line: "The same lines you approved, standing in the Abuja sun.",
  },
] as const;

/** VERIFY — illustrative schedule for an off-plan purchase. */
export const MILESTONES = [
  {
    n: "01",
    wk: "Month 00",
    name: "Inspect & Reserve",
    line: "Walk the estate with us, choose your home and hold it with a low initial deposit.",
  },
  {
    n: "02",
    wk: "Month 00–01",
    name: "Allocation & Papers",
    line: "Contract of sale, allocation letter, and your balance spread over 12 to 18 months.",
  },
  {
    n: "03",
    wk: "Month 01–08",
    name: "Foundation & Frame",
    line: "Setting out, foundations, blockwork and slabs — with progress photos as your home rises.",
  },
  {
    n: "04",
    wk: "Month 08–16",
    name: "Roof & Finishes",
    line: "Roof on, then the finish you chose: tiles, kitchen, fittings, paint. Finished to your taste.",
  },
  {
    n: "05",
    wk: "Month 18",
    name: "Keys & Handover",
    line: "Final walkthrough, snag list, keys in your hand — welcome to Paradise.",
  },
] as const;
