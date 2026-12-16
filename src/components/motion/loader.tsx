"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { PawPrint } from "lucide-react";

declare global {
  interface Window {
    __rplReady?: boolean;
  }
}

export const READY_EVENT = "rpl:ready";

function markReady() {
  window.__rplReady = true;
  window.dispatchEvent(new Event(READY_EVENT));
}

/**
 * First-visit loader: a count to 100 and two panels that split open, about a second long.
 * Shown only when the head script added `m-load` (first visit this session, motion allowed).
 * CSS hides it on its own after 3 s if JavaScript never runs.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("m-load") || !root.current) {
      markReady();
      return;
    }
    html.classList.add("m-live");
    const el = root.current;
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        el.style.display = "none";
        html.classList.remove("m-load");
        try {
          sessionStorage.setItem("rpl_seen", "1");
        } catch {}
        window.__lenis?.start();
      },
    });
    tl.to(counter, {
      v: 100,
      duration: 0.85,
      ease: "power2.inOut",
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
      },
    })
      .to(el.querySelector(".loader-bar"), { scaleX: 1, duration: 0.85, ease: "power2.inOut" }, 0)
      .to(el.querySelector(".loader-inner"), { yPercent: -30, opacity: 0, duration: 0.35, ease: "power2.in" }, 0.85)
      .add(markReady, 0.95)
      .to(el.querySelector(".loader-top"), { yPercent: -100, duration: 0.75, ease: "expo.inOut" }, 0.9)
      .to(el.querySelector(".loader-bottom"), { yPercent: 100, duration: 0.75, ease: "expo.inOut" }, 0.9);
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={root} className="loader fixed inset-0 z-[200]" aria-hidden>
      <div className="loader-top absolute inset-x-0 top-0 h-1/2 bg-navy" />
      <div className="loader-bottom absolute inset-x-0 bottom-0 h-1/2 bg-navy" />
      <div className="loader-inner absolute inset-0 flex flex-col items-center justify-center gap-6 text-white">
        <span className="flex size-14 items-center justify-center rounded-full bg-sun text-navy-deep">
          <PawPrint className="size-7" strokeWidth={2.2} />
        </span>
        <span className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-none italic">Risho&apos;s Paw Lounge</span>
        <div className="flex w-[min(260px,60vw)] items-center gap-4">
          <span className="relative h-px flex-1 overflow-hidden bg-white/20">
            <span className="loader-bar absolute inset-0 origin-left scale-x-0 bg-sun" />
          </span>
          <span ref={num} className="w-9 text-right font-mono text-[13px] tabular-nums text-white/70">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
