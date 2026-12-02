"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Logo } from "@/components/logo";
import { useSite } from "@/components/site-context";
import { CHAPTERS, NAV_LINKS } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

type Theme = "film" | "light" | "dark";

/**
 * One nav for six chapters. It stays out of the way over the welcome card
 * (which carries its own bar), then reads each section's `data-nav` to
 * switch between film (clear, white), light (paper) and dark (ink), shows
 * the current chapter, and draws the page progress as a thin red line.
 */
export function Nav() {
  const [visible, setVisible] = useState(false);
  const [theme, setTheme] = useState<Theme>("film");
  const [chapter, setChapter] = useState<(typeof CHAPTERS)[number]>(CHAPTERS[1]);
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const { shortlist } = useSite();

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    const welcome = document.getElementById("welcome");

    if (welcome) {
      triggers.push(
        ScrollTrigger.create({
          trigger: welcome,
          start: "bottom 35%",
          end: "max",
          onToggle: (self) => setVisible(self.isActive),
        }),
      );
    } else {
      queueMicrotask(() => setVisible(true));
    }

    document.querySelectorAll<HTMLElement>("[data-nav]").forEach((el) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 32px",
          end: "bottom 32px",
          onToggle: (self) => {
            if (self.isActive) setTheme(el.dataset.nav as Theme);
          },
        }),
      );
    });

    document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
      const ch = CHAPTERS.find((c) => c.id === el.dataset.chapter);
      if (!ch) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (self.isActive) setChapter(ch);
          },
        }),
      );
    });

    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        },
      }),
    );

    return () => triggers.forEach((t) => t.kill());
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const skin =
    theme === "film"
      ? "bg-transparent text-white"
      : theme === "dark"
        ? "bg-ink/80 text-paper shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        : "bg-paper/80 text-ink shadow-[0_1px_0_rgba(18,17,16,0.08)] backdrop-blur-md";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow] duration-500 ease-[var(--ease-soft)] ${skin} ${
        visible || open ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <nav className="mx-auto flex h-[var(--nav-h)] max-w-[1600px] items-center justify-between gap-6 px-5 md:px-8">
        <div className="flex items-center gap-6">
          <a href="#welcome" aria-label="The Paradise Abuja — back to the start">
            <Logo tone={theme === "light" ? "brand" : "light"} />
          </a>
          <span
            className={`hidden items-center gap-2 border-l pl-6 font-mono text-[10px] uppercase tracking-[0.28em] lg:flex ${
              theme === "light" ? "border-ink/15 text-ink/55" : "border-white/20 text-white/65"
            }`}
          >
            <span className={theme === "light" ? "text-paradise" : "text-paradise-soft"}>{chapter.no}</span>
            {chapter.label}
          </span>
        </div>

        <ul className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={`text-[11px] font-medium uppercase tracking-[0.26em] transition-colors hover:text-paradise ${
                  theme === "light" ? "text-ink/70" : "text-white/80"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {shortlist.length > 0 && (
            <a
              href="#inspect"
              className={`hidden items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] sm:inline-flex ${
                theme === "light" ? "border-ink/15" : "border-white/25"
              }`}
            >
              Shortlist
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-paradise px-1 text-[10px] text-paper">
                {shortlist.length}
              </span>
            </a>
          )}
          <a
            href="#inspect"
            className={`whitespace-nowrap rounded-full px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors sm:px-5 ${
              theme === "light"
                ? "bg-ink text-paper hover:bg-paradise"
                : "bg-paper text-ink hover:bg-paradise hover:text-paper"
            }`}
          >
            <span className="hidden sm:inline">Book </span>
            <span className="sm:hidden">Inspect</span>
            <span className="hidden sm:inline">inspection</span>
          </a>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center md:hidden"
            aria-expanded={open}
            aria-controls="nav-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 top-0 h-[1.5px] w-5 bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`}
              />
              <span
                className={`absolute bottom-0 left-0 h-[1.5px] w-5 bg-current transition-transform ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </nav>

      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
        <span ref={barRef} className="block h-full w-full origin-left bg-paradise" style={{ transform: "scaleX(0)" }} />
      </span>

      {open && (
        <div id="nav-sheet" className="fixed inset-x-0 top-[var(--nav-h)] h-[calc(100svh-var(--nav-h))] bg-ink px-6 py-10 text-paper md:hidden">
          <ol className="space-y-5">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 font-display text-4xl font-semibold tracking-tight"
                >
                  <span className="font-mono text-xs text-paradise-soft">{c.no}</span>
                  {c.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </header>
  );
}
