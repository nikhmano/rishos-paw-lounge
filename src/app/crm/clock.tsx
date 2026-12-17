"use client";

import { useSyncExternalStore } from "react";

/** A live India-time clock, ticking each second. Blank on the server so it never shows a stale time. */
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const now = () => Math.floor(Date.now() / 1000);

export function Clock() {
  const sec = useSyncExternalStore(subscribe, now, () => 0);
  if (!sec) return <span className="inline-block w-[7ch]" />;
  const t = new Date(sec * 1000).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
  return (
    <time dateTime={new Date(sec * 1000).toISOString()} className="tabular-nums" suppressHydrationWarning>
      {t}
    </time>
  );
}
