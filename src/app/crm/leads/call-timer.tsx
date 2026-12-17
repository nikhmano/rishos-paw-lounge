"use client";

import { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Counts down to a new lead's call deadline, every second. Past it, it turns red and counts up.
 * Starts from the server's clock (`now`) so the first paint matches, then follows the device.
 */
export function CallTimer({
  by,
  now,
  className,
}: {
  by: number;
  now: number;
  className?: string;
}) {
  const [t, setT] = useState(now);
  useEffect(() => {
    // Line up with the device clock at once, then tick each second.
    const tick = () => setT(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const left = by - t;
  const late = left <= 0;
  const s = Math.floor(Math.abs(left) / 1000);
  const clock =
    s >= 3600
      ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`
      : `${Math.floor(s / 60)}:${two(s % 60)}`;

  return (
    <span
      role="timer"
      aria-label={late ? `Call overdue by ${clock}` : `Call within ${clock}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums",
        late
          ? "bg-[#d64545]/15 text-[#ff8a8a]"
          : left < 15 * 60_000
            ? "bg-[#f5a66b]/15 text-[#f5a66b]"
            : "bg-sun/15 text-sun",
        className,
      )}
    >
      <PhoneCall
        className={cn(
          "size-3.5",
          !late && "motion-safe:animate-[ring_1.6s_ease-in-out_infinite]",
        )}
        aria-hidden
      />
      {late ? `Overdue ${clock}` : `Call in ${clock}`}
    </span>
  );
}
