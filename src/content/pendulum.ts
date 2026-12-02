import type { Intent } from "@/components/site-context";
import type { Filters } from "./homes";

export type Question = { text: string; href: string };

export type Audience = {
  id: Intent;
  label: string;
  questions: Question[];
  /** One answer for every question — it shows on the red side of the cord. */
  answer: string;
  answerHref: string;
  /** Pre-filter the runway when this audience follows a link. */
  filters?: Partial<Filters>;
};

/**
 * The cord is a wiper: the question shows on the paper side, the answer on
 * the red side, and every swing brings the next question. "Welcome to
 * Paradise" and "Own a piece of Paradise" are the brand's own lines.
 */
export const AUDIENCES: Audience[] = [
  {
    id: "home",
    label: "Buy a home",
    questions: [
      { text: "Need a home in Abuja?", href: "#homes" },
      { text: "Tired of paying rent?", href: "#homes" },
      { text: "Want it finished your way?", href: "#build" },
      { text: "Need room to grow?", href: "#types" },
    ],
    answer: "Welcome to Paradise.",
    answerHref: "#tour",
  },
  {
    id: "invest",
    label: "Invest",
    questions: [
      { text: "Looking to invest?", href: "#homes" },
      { text: "Want rental income?", href: "#homes" },
      { text: "Want an asset that grows?", href: "#types" },
    ],
    answer: "Invest in Paradise.",
    answerHref: "#homes",
  },
  {
    id: "land",
    label: "Buy land",
    questions: [
      { text: "Need land to build on?", href: "#homes" },
      { text: "Want a serviced plot?", href: "#homes" },
      { text: "Planning your own home?", href: "#build" },
    ],
    answer: "Own a piece of Paradise.",
    answerHref: "#homes",
    filters: { type: "plot" },
  },
  {
    id: "agent",
    label: "I'm an agent",
    questions: [
      { text: "Are you a realtor?", href: "#inspect" },
      { text: "Got buyers waiting?", href: "#inspect" },
    ],
    answer: "Partner with Paradise.",
    answerHref: "#inspect",
  },
];
