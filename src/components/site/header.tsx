"use client";

import { useEffect, useState } from "react";
import { PawPrint } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "#the-place", label: "The place" },
  { href: "#a-day-here", label: "A day here" },
  { href: "#safety", label: "Safety" },
  { href: "#reviews", label: "Reviews" },
  { href: "#ask-ai", label: "FAQ" },
];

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

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-[var(--header-h)] bg-cream/90 backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_1px_0_var(--line)]",
      )}
    >
      <nav aria-label="Main" className="wrap flex h-full items-center justify-between gap-6">
        <a href="#top" aria-label="Risho's Paw Lounge, back to top" className="min-h-11 flex items-center">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link-draw text-[15px] font-medium text-ink/80 hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        {/* On phones the hero button and the bottom bar carry the action. */}
        <a href="#book" data-magnetic className="btn btn-navy hidden min-h-11 px-5 text-[14px] sm:inline-flex">
          Book a free visit
        </a>
      </nav>
    </header>
  );
}
