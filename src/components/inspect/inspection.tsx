"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite, type Intent } from "@/components/site-context";
import { FILTER_OPTIONS, HOMES, PLANS, nairaShort } from "@/content/homes";
import { PHOTOS } from "@/content/media";
import { SITE } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

const PURPOSES: { value: Intent; label: string }[] = [
  { value: "home", label: "Buy a home to live in" },
  { value: "invest", label: "Invest / rental income" },
  { value: "land", label: "Buy a plot" },
  { value: "agent", label: "I'm a real estate agent" },
];

const field =
  "w-full border-b border-paper/25 bg-transparent py-2.5 text-[15px] text-paper outline-none transition-colors placeholder:text-paper/30 focus:border-paradise-soft";
const labelCls = "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.28em] text-paper/50";

/**
 * 06 — Inspection. A private, unhurried request: the purpose arrives from
 * the pendulum, estate and type from the runway filters, and the shortlist
 * rides along. Sends through the visitor's own mail app (wire this to the
 * sales CRM before launch — see README).
 */
export function Inspection() {
  const ref = useRef<HTMLElement>(null);
  const { shortlist, removeFromShortlist, intent, filters } = useSite();
  const [purpose, setPurpose] = useState<Intent | null>(null);
  const [estate, setEstate] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-contact-bg]",
        { yPercent: -12 },
        { yPercent: 12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(
        "[data-contact-panel]",
        { opacity: 0, y: 72 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 65%", once: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const items = shortlist
    .map((s) => {
      const home = HOMES.find((h) => h.id === s.homeId);
      const unit = home?.units.find((u) => u.id === s.unitId);
      const plan = PLANS.find((p) => p.id === s.plan);
      return home && unit ? { key: s.key, home, unit, plan } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const lines = [
      `Name: ${name}`,
      `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email") || "—"}`,
      `I want to: ${PURPOSES.find((p) => p.value === data.get("purpose"))?.label ?? "—"}`,
      `Estate: ${FILTER_OPTIONS.estate.find((o) => o.value === data.get("estate"))?.label ?? "Any"}`,
      `Home type: ${FILTER_OPTIONS.type.find((o) => o.value === data.get("type"))?.label ?? "Any"}`,
      "",
      items.length ? "Shortlist:" : "Shortlist: —",
      ...items.map((i) => `• ${i.home.name} (${i.home.estate}) — ${i.unit.title}, ${i.plan?.label}, from ${nairaShort(i.unit.price)}`),
      "",
      String(data.get("message") ?? ""),
    ];
    const href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Inspection request — ${name}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
    window.location.assign(href);
    setSent(name.split(" ")[0] || "there");
  };

  return (
    <section ref={ref} id="inspect" data-chapter="inspect" data-nav="dark" className="relative overflow-hidden py-28 md:py-40">
      <div data-contact-bg className="absolute inset-x-0 -top-[12%] h-[124%]">
        <img src={PHOTOS.homeCrest.src} alt="" aria-hidden loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ink/65" />
      </div>

      <div
        data-contact-panel
        className="relative z-10 mx-4 grid max-w-6xl gap-12 bg-ink p-8 text-paper shadow-[0_40px_120px_-40px_rgba(0,0,0,0.7)] md:mx-auto md:grid-cols-[1fr_1.15fr] md:p-16"
      >
        <div>
          <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.4em] text-paradise-soft">
            <span className="h-px w-8 bg-paradise-soft" />
            06 — Book an inspection
          </p>
          <h2 className="font-serif text-5xl leading-[1.02] md:text-[4.2rem]">
            Inspections are private,
            <br />
            <em className="text-[#ffb4a8]">and unhurried.</em>
          </h2>
          <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-paper/70">
            Tell us what you&apos;re looking for. We&apos;ll walk the estate with you, answer every question, and never
            share your details.
          </p>
          <div className="mt-10 space-y-1.5 border-l border-paradise-soft/50 pl-5 text-sm font-light text-paper/70">
            <p className="text-paper">The Paradise Abuja — sales office</p>
            {SITE.office.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p className="pt-2">
              {SITE.phones.map((p, i) => (
                <span key={p.href}>
                  {i > 0 && " · "}
                  <a href={p.href} className="hover:text-paper">
                    {p.label}
                  </a>
                </span>
              ))}
            </p>
            <p>
              <a href={`mailto:${SITE.email}`} className="text-[#ffb4a8] hover:text-paper">
                {SITE.email}
              </a>
            </p>
          </div>
        </div>

        {sent ? (
          <div className="flex flex-col justify-center" role="status">
            <p className="font-serif text-4xl leading-tight md:text-5xl">
              Thank you, {sent}.
              <br />
              <em className="text-[#ffb4a8]">Welcome to Paradise.</em>
            </p>
            <p className="mt-5 max-w-sm text-sm font-light leading-relaxed text-paper/70">
              Your email app has opened with your request ready to send. Once it&apos;s on its way, our sales team will
              call you to agree a time. Prefer to talk now? Call {SITE.phones[0].label}.
            </p>
            <button
              type="button"
              onClick={() => setSent(null)}
              className="mt-8 self-start text-[11px] uppercase tracking-[0.28em] text-paper/60 underline underline-offset-4 hover:text-paper"
            >
              Edit my request
            </button>
          </div>
        ) : (
          <form className="flex flex-col gap-6 self-center" onSubmit={onSubmit}>
            <div className="grid gap-6 md:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Full name *</span>
                <input name="name" required autoComplete="name" className={field} placeholder="Amaka Okafor" />
              </label>
              <label className="block">
                <span className={labelCls}>Phone *</span>
                <input
                  name="phone"
                  required
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="[0-9+()\s-]{7,}"
                  className={field}
                  placeholder="0803 000 0000"
                />
              </label>
            </div>
            <label className="block">
              <span className={labelCls}>Email</span>
              <input name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" />
            </label>
            <div className="grid gap-6 md:grid-cols-3">
              <label className="block">
                <span className={labelCls}>I want to</span>
                <select
                  name="purpose"
                  value={purpose ?? intent}
                  onChange={(e) => setPurpose(e.target.value as Intent)}
                  className={`${field} [&>option]:text-ink`}
                >
                  {PURPOSES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>Estate</span>
                <select
                  name="estate"
                  value={estate ?? filters.estate}
                  onChange={(e) => setEstate(e.target.value)}
                  className={`${field} [&>option]:text-ink`}
                >
                  {FILTER_OPTIONS.estate.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>Home type</span>
                <select
                  name="type"
                  value={type ?? filters.type}
                  onChange={(e) => setType(e.target.value)}
                  className={`${field} [&>option]:text-ink`}
                >
                  {FILTER_OPTIONS.type.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {items.length > 0 && (
              <div>
                <span className={labelCls}>Your shortlist</span>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {items.map((i) => (
                    <li
                      key={i.key}
                      className="flex items-center gap-2 rounded-full bg-paper/8 py-1.5 pl-3.5 pr-1.5 text-[12.5px] text-paper/85"
                    >
                      <span>
                        <b className="font-semibold text-paper">{i.home.name}</b> · {i.unit.title} · {i.plan?.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromShortlist(i.key)}
                        aria-label={`Remove ${i.home.name} ${i.unit.title} from shortlist`}
                        className="grid h-6 w-6 place-items-center rounded-full text-paper/60 hover:bg-paradise hover:text-paper"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <label className="block">
              <span className={labelCls}>Anything we should know?</span>
              <textarea
                name="message"
                rows={2}
                className={`${field} resize-none`}
                placeholder="Preferred day, budget, family size…"
              />
            </label>

            <button
              type="submit"
              className="mt-2 self-start bg-paradise px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.32em] text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              Request an inspection
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
