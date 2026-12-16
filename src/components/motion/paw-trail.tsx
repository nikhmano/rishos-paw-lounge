"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const POOL = 14;
const STEP = 70; // px of pointer travel between prints

/**
 * Paw prints follow the mouse across the hero, alternating left and right
 * like real steps, each turned the way the pointer is heading. Mouse only.
 */
export function PawTrail({ targetId = "top" }: { targetId?: string }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = document.getElementById(targetId);
    const box = layer.current;
    if (!host || !box) return;
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const prints = Array.from(box.children) as HTMLElement[];
    let i = 0;
    let side = 1;
    let last: { x: number; y: number } | null = null;

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) {
        last = { x, y };
        return;
      }
      const dx = x - last.x;
      const dy = y - last.y;
      if (Math.hypot(dx, dy) < STEP) return;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const ox = Math.cos((angle * Math.PI) / 180) * 12 * side;
      const oy = Math.sin((angle * Math.PI) / 180) * 12 * side;
      last = { x, y };
      side *= -1;

      const p = prints[i++ % POOL];
      gsap.killTweensOf(p);
      gsap.set(p, { x: x + ox - 14, y: y + oy - 14, rotate: angle, scale: 0.4, opacity: 0 });
      gsap
        .timeline()
        .to(p, { scale: 1, opacity: 0.85, duration: 0.25, ease: "back.out(2)" })
        .to(p, { opacity: 0, scale: 0.8, duration: 0.9, ease: "power2.in" }, 0.55);
    };
    const onLeave = () => {
      last = null;
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [targetId]);

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      {Array.from({ length: POOL }).map((_, k) => (
        <svg
          key={k}
          viewBox="0 0 24 24"
          className="absolute top-0 left-0 size-7 text-sun opacity-0"
          fill="currentColor"
        >
          <circle cx="7" cy="5.5" r="2.2" />
          <circle cx="12" cy="3.8" r="2.2" />
          <circle cx="17" cy="5.5" r="2.2" />
          <circle cx="19.5" cy="10.5" r="2" />
          <circle cx="4.5" cy="10.5" r="2" />
          <path d="M12 9.5c-3.6 0-6.3 4.3-6.3 7.2 0 2.2 1.6 3.3 3.4 3.3 1.3 0 2-.6 2.9-.6s1.6.6 2.9.6c1.8 0 3.4-1.1 3.4-3.3 0-2.9-2.7-7.2-6.3-7.2Z" />
        </svg>
      ))}
    </div>
  );
}
