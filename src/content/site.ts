/**
 * Brand facts, all taken from tprabj.com (Dec 2026). Anything marked
 * VERIFY should be confirmed with the Paradise Abuja team before launch.
 */
export const SITE = {
  name: "The Paradise Abuja",
  short: "Paradise Abuja",
  tagline: "A beautiful place to live",
  founded: 2018,
  homesDelivered: "1,500+",
  estates: ["Life Camp I", "Life Camp II", "Katampe", "Idu"] as const,
  office: ["Off High Court Road", "Lifecamp 1, Abuja, Nigeria"],
  phones: [
    { label: "0814 990 6757", href: "tel:+2348149906757" },
    { label: "0814 990 6727", href: "tel:+2348149906727" },
  ],
  email: "info@theparadiseabuja.com",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/theparadiseabuja/" },
    { label: "Facebook", href: "https://www.facebook.com/theparadiseabujang/" },
    { label: "X", href: "https://twitter.com/theparadiseabj" },
  ],
  coords: "9.0765° N, 7.3986° E",
} as const;

export const CHAPTERS = [
  { id: "welcome", no: "01", label: "Welcome" },
  { id: "tour", no: "02", label: "The tour" },
  { id: "build", no: "03", label: "Blueprint to keys" },
  { id: "types", no: "04", label: "Building types" },
  { id: "homes", no: "05", label: "The homes" },
  { id: "inspect", no: "06", label: "Inspection" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

export const NAV_LINKS = [
  { href: "#tour", label: "The tour" },
  { href: "#build", label: "The build" },
  { href: "#types", label: "Types" },
  { href: "#homes", label: "Homes" },
] as const;
