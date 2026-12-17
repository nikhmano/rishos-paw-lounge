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
      className="sticky top-[calc(var(--header-h)+10px)] z-20 flex justify-center px-[var(--gutter)] py-2"
    >
      <ul
        ref={row}
        className="relative flex max-w-full gap-2 overflow-x-auto rounded-xl bg-white/90 p-1.5 backdrop-blur-md [scrollbar-width:none]"
      >
        {tabs.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              data-tab={id}
              aria-current={active === id ? "location" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-lg px-3 text-[17px] whitespace-nowrap transition-colors",
                active === id ? "bg-[#F66C51] font-medium text-white" : "bg-[#FEEFEC] text-[#F66C51]/60 hover:text-[#F66C51]",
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
