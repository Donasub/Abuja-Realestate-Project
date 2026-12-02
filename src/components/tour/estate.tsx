"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ESTATE_SPACES, ESTATE_STATS } from "@/content/journey";

gsap.registerPlugin(ScrollTrigger);

/**
 * The estate — six reasons, one pinned frame. Scrolling the list on the
 * right cross-fades the photograph on the left; every picture is a real
 * Paradise Abuja estate.
 */
export function Estate() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const triggers = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-space]")).map((space, i) =>
      ScrollTrigger.create({
        trigger: space,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => {
          if (self.isActive) setActive(i);
        },
      }),
    );
    const head = gsap.fromTo(
      el.querySelector("[data-res-head]"),
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 75%", once: true },
      },
    );
    return () => {
      triggers.forEach((t) => t.kill());
      head.scrollTrigger?.kill();
      head.kill();
    };
  }, []);

  const current = ESTATE_SPACES[active];

  return (
    <section ref={ref} id="estate" data-nav="light" className="relative bg-linen py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <div data-res-head className="mb-20 md:mb-28">
          <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.42em] text-paradise">
            <span className="h-px w-8 bg-paradise" />
            The estate
          </p>
          <div className="flex flex-wrap items-end justify-between gap-10">
            <h2 className="font-serif text-5xl leading-[1.02] md:text-7xl">
              One address,
              <br />
              six reasons to stay.
            </h2>
            <dl className="grid grid-cols-2 gap-x-10 gap-y-5 border-l border-ink/15 pl-8 sm:grid-cols-4">
              {ESTATE_STATS.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-[10px] uppercase tracking-[0.24em] text-ink/50">{label}</dt>
                  <dd className="font-serif text-4xl text-ink md:text-[2.6rem]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div className="hidden md:block">
            <div className="sticky top-24 h-[72vh] overflow-hidden bg-ink shadow-[0_40px_100px_-40px_rgba(18,17,16,0.55)]">
              {ESTATE_SPACES.map((s, i) => (
                <img
                  key={s.img.src}
                  src={s.img.src}
                  alt={s.img.alt}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-out ${
                    i === active ? "scale-105 opacity-100" : "scale-100 opacity-0"
                  }`}
                />
              ))}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/75 to-transparent p-6 text-white">
                <span className="font-serif text-2xl">
                  {current.no} — {current.name}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/70">
                  Paradise Abuja
                </span>
              </div>
              <div className="absolute right-5 top-5 flex flex-col gap-2">
                {ESTATE_SPACES.map((s, i) => (
                  <span
                    key={s.no}
                    className={`h-[2px] transition-all duration-500 ${i === active ? "w-7 bg-paradise" : "w-4 bg-white/45"}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            {ESTATE_SPACES.map((s, i) => (
              <article
                key={s.no}
                data-space
                className="flex min-h-[62vh] flex-col justify-center border-b border-ink/10 py-14 last:border-b-0 md:min-h-[68vh]"
              >
                <div className="mb-8 overflow-hidden md:hidden">
                  <img src={s.img.src} alt={s.img.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                </div>
                <div className="flex items-baseline gap-5">
                  <span
                    className={`font-serif text-6xl transition-colors duration-500 md:text-7xl ${
                      i === active ? "text-paradise" : "text-ink/20"
                    }`}
                  >
                    {s.no}
                  </span>
                  <h3 className="font-serif text-4xl md:text-6xl">{s.name}</h3>
                </div>
                <p className="mt-6 max-w-md text-base font-light leading-relaxed text-ink/70">{s.copy}</p>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.28em] text-paradise">{s.dims}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-8 border-t border-ink/15 pt-10">
          <p className="font-serif text-4xl md:text-5xl">
            See it for yourself — <em className="text-paradise">inspections by appointment</em>
          </p>
          <a
            href="#inspect"
            className="bg-ink px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.32em] text-paper transition-colors hover:bg-paradise"
          >
            Book an inspection
          </a>
        </div>
      </div>
    </section>
  );
}
