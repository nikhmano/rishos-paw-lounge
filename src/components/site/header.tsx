"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PawPrint } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "#the-place", label: "The place" },
  { href: "#a-day-here", label: "A day here" },
  { href: "#safety", label: "Safety" },
  { href: "#reviews", label: "Reviews" },
  { href: "/know-your-pet", label: "Know your pet" },
  { href: "#book", label: "Ask Kuldeep" },
];

/** What the island says while you're inside each section. */
const sectionLabels: Record<string, string> = {
  nights: "Your nights away",
  why: "Why switch",
  "the-place": "The place",
  services: "Services",
  "a-day-here": "A day here",
  people: "The people",
  "new-year": "New Year's Eve",
  safety: "Safety",
  reviews: "Reviews",
  book: "Your free visit",
  "find-us": "Find us",
};

export function Wordmark({ invert = false }: { invert?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-full bg-sun text-navy-deep">
        <PawPrint className="size-[18px]" strokeWidth={2.4} aria-hidden />
      </span>
      <span
        className={cn(
          "font-display text-[18px] leading-none font-semibold tracking-[-0.01em] whitespace-nowrap sm:text-[19px]",
          invert ? "text-white" : "text-navy-deep",
        )}
      >
        Risho&apos;s Paw Lounge
      </span>
    </span>
  );
}

/**
 * Dynamic-island header: a dark pill floating at the top centre.
 * Wide with every link over the hero; past it, it shrinks to the logo, the section
 * you're in and the booking button, and opens up again on hover or keyboard focus.
 */
export function Header() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const home = pathname === "/";
  // In-page anchors point back to the long page when we're on another route.
  const to = (href: string) => (href.startsWith("#") && !home ? `/${href}` : href);
  const onGuides = pathname.startsWith("/know-your-pet");
  const [overHero, setOverHero] = useState(true);
  // Is the island floating over a dark band (hero photo, navy sections)? Sets its text colour.
  const [onDark, setOnDark] = useState(true);
  const [open, setOpen] = useState(false);
  // A short grace period before closing, so brushing the edge doesn't flick it open and shut.
  const closeTimer = useRef<number | undefined>(undefined);
  const openNow = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    // Measure every section's page position once (and again on resize or late layout),
    // so scrolling only compares numbers: no layout reads, no re-render unless a value changes.
    let heroEnd = 8;
    let dark: [number, number][] = [];
    let named: [string, number, number][] = [];
    const measure = () => {
      const y0 = window.scrollY;
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return [r.top + y0, r.bottom + y0] as [number, number];
      };
      const hero = document.getElementById("top");
      heroEnd = hero ? hero.offsetHeight * 0.6 : 8;
      dark = Array.from(document.querySelectorAll("[data-tone='dark']")).map(box);
      named = Object.keys(sectionLabels).flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [[id, ...box(el)] as [string, number, number]] : [];
      });
    };
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setOverHero(y < heroEnd);
      setOnDark(dark.some(([t, b]) => t <= y + 40 && b >= y + 40));
      const mid = y + window.innerHeight * 0.45;
      let current: string | null = null;
      for (const [id, t, b] of named) if (t <= mid && b >= mid) current = id;
      setSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.clearTimeout(closeTimer.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const expanded = overHero || open;
  const label = overHero ? null : section ? sectionLabels[section] : onGuides ? "Know your pet" : null;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 340, damping: 34, mass: 0.85 };
  const fade = reduce ? { duration: 0 } : { duration: 0.22 };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <motion.nav
        layout
        transition={spring}
        aria-label="Main"
        // Opens only from the middle (the paw and the section name): pointing at "Book a free visit"
        // or brushing the edge leaves it as it is, so the button doesn't run away from the click.
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || open) return;
          if ((e.target as Element).closest("[data-island-center]")) openNow();
        }}
        onPointerEnter={() => window.clearTimeout(closeTimer.current)}
        onPointerLeave={closeSoon}
        onFocus={(e) => {
          if (!(e.target as Element).closest("[data-book]")) openNow();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) closeSoon();
        }}
        style={{ borderRadius: 999 }}
        className={cn(
          "glass-island pointer-events-auto relative flex h-[58px] items-center gap-2 overflow-hidden py-1.5 pr-1.5 pl-1.5 transition-colors duration-500",
          onDark ? "glass-island-dark text-white" : "glass-island-light text-navy-deep",
          expanded ? "w-full max-w-[1120px]" : "w-auto",
        )}
      >
        <motion.a
          layout="position"
          transition={spring}
          href={home ? "#top" : "/"}
          aria-label={home ? "Risho's Paw Lounge, back to top" : "Risho's Paw Lounge, home"}
          data-island-center
          className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-full pr-3"
        >
          <span className="flex size-[46px] items-center justify-center rounded-full bg-sun text-navy-deep">
            <PawPrint className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            {label && !open ? (
              <motion.span
                key={label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={fade}
                className="flex items-center gap-2 text-[14.5px] font-medium whitespace-nowrap"
              >
                <span className="relative flex size-2" aria-hidden>
                  <span className="absolute inset-0 animate-ping rounded-full bg-sun/70 motion-reduce:hidden" />
                  <span className="relative size-2 rounded-full bg-sun" />
                </span>
                {label}
              </motion.span>
            ) : (
              <motion.span
                key="name"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="font-display text-[18px] leading-none font-semibold whitespace-nowrap"
              >
                Risho&apos;s Paw Lounge
              </motion.span>
            )}
          </AnimatePresence>
        </motion.a>

        {/* popLayout: the links step out of the layout the moment the island closes, so the
            shrink starts at once instead of waiting for their fade. */}
        <AnimatePresence initial={false} mode="popLayout">
          {expanded && (
            <motion.ul
              key="links"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25, delay: reduce ? 0 : 0.1 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="mx-auto hidden items-center gap-0.5 lg:flex"
            >
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={to(l.href)}
                    aria-current={l.href === "/know-your-pet" && onGuides ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-full px-3.5 text-[14.5px] font-medium whitespace-nowrap transition-colors",
                      (!overHero && section === l.href.slice(1)) || (l.href === "/know-your-pet" && onGuides)
                        ? onDark
                          ? "bg-white/15"
                          : "bg-navy/10"
                        : onDark
                          ? "text-white/80 hover:bg-white/10 hover:text-white"
                          : "text-navy-deep/75 hover:bg-navy/8 hover:text-navy-deep",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        {/* Phones have the bottom bar for booking, so the island stays small there. */}
        <motion.a
          layout="position"
          transition={spring}
          href={to("#book")}
          data-book
          className="btn btn-sun ml-auto hidden min-h-11 shrink-0 px-5 text-[14px] sm:inline-flex"
        >
          Book a free visit
        </motion.a>
      </motion.nav>
    </header>
  );
}
