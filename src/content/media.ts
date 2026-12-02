/**
 * Every picture and film on the site lives here, so swapping is one edit.
 *
 * ⚠ PLACEHOLDERS — `tour`, `build` and `plates` are hot-linked from the
 * SmartDuke demos. SmartDuke states its demo media are "placeholders for
 * preview only, not licensed for a live site". Before launch, replace them
 * with Paradise Abuja's own films and renders (README → "Media to replace").
 *
 * Everything under /media/paradise is Paradise Abuja's own photography,
 * taken from the gallery on tprabj.com and re-compressed for the web.
 */
const SD = "https://smartduke.studio/demo";

export const FILMS = {
  /** Walkthrough film scrubbed by scroll in chapter 02 — PLACEHOLDER. */
  tour: {
    src: `${SD}/arden/tour.mp4`,
    poster: `${SD}/arden/img/approach.webp`,
  },
  /** Hologram → scale model → built house, chapter 03 — PLACEHOLDER. */
  build: {
    src: `${SD}/forma/idea.mp4`,
    poster: `${SD}/forma/img/poster.webp`,
  },
} as const;

const P = "/media/paradise";

export const PHOTOS = {
  estateGate: { src: `${P}/estate-gate.jpg`, alt: "Aerial view of a Paradise estate entrance and gatehouse" },
  estateRidge: { src: `${P}/estate-ridge.jpg`, alt: "Apartment blocks and duplex streets along a green ridge" },
  estateCourt: { src: `${P}/estate-court.jpg`, alt: "Aerial view of a finished Paradise estate with apartments and duplexes" },
  estateWide: { src: `${P}/estate-wide.jpg`, alt: "Wide aerial view across a Paradise estate" },
  streetPanorama: { src: `${P}/street-panorama.jpg`, alt: "A paved street of finished Paradise duplexes" },
  streetPalms: { src: `${P}/street-palms.jpg`, alt: "Palm-lined estate road leading to a cream duplex" },
  terracesAerial: { src: `${P}/terraces-aerial.jpg`, alt: "Aerial view of Paradise terrace duplexes" },
  homePalm: { src: `${P}/home-palm.jpg`, alt: "Detached duplex with an orange door behind a palm-fringed forecourt" },
  homeIvory: { src: `${P}/home-ivory.jpg`, alt: "Cream fully detached duplex with an orange-lit balcony" },
  homeCrest: { src: `${P}/home-crest.jpg`, alt: "Corner detached duplex with a raked maroon roof and white fence" },
  homeLinea: { src: `${P}/home-linea.jpg`, alt: "Render of three-storey terrace homes with orange accents" },
  homeTwin: { src: `${P}/home-twin.jpg`, alt: "A pair of semi-detached duplexes with orange recesses" },
  homeDuet: { src: `${P}/home-duet.jpg`, alt: "Semi-detached duplexes with cars parked in front" },
  homeRidge: { src: `${P}/home-ridge.jpg`, alt: "Four-storey apartment blocks against a green hillside" },
} as const;

/** Blueprint-to-built plates (chapter 03 strip) — PLACEHOLDER. */
export const PLATES = {
  sketch: `${SD}/forma/img/sketch.webp`,
  model: `${SD}/forma/img/model.webp`,
  built: `${SD}/forma/img/built.webp`,
} as const;
