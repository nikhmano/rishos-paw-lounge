"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** The pill row under the header: jumps to a section and lights up the one you are reading. */
export function GuideTabs({ tabs }: { tabs: readonly (readonly [string, string])[] }) {
  const [active, setActive] = useState(tabs[0][0]);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = tabs.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setActive(seen[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [tabs]);

  // Keep the lit pill in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    // Scroll only the pill row sideways, never the page.
    const ul = row.current;
    const pill = ul?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!ul || !pill || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: pill.offsetLeft - (ul.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[calc(var(--header-h)+10px)] z-20 flex justify-center px-[var(--gutter)] py-3"
    >
      <ul
        ref={row}
        className="relative flex max-w-full gap-1.5 overflow-x-auto rounded-full bg-white/85 p-1.5 shadow-[0_10px_30px_-18px_rgb(18_28_74/0.45)] ring-1 ring-navy/10 backdrop-blur-md [scrollbar-width:none]"
      >
        {tabs.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              data-tab={id}
              aria-current={active === id ? "location" : undefined}
              className={cn(
                "flex min-h-10 items-center rounded-full px-4 text-[14.5px] font-medium whitespace-nowrap transition-colors",
                active === id ? "bg-navy text-white" : "text-navy-deep hover:bg-sun/25",
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
