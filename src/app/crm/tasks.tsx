"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { Panel } from "@/components/crm/ui";
import type { Tone } from "@/components/crm/model";

export type Task = {
  id: string;
  tone: Tone;
  title: string;
  detail: string;
  href: string;
};

const DOT: Record<Tone, string> = {
  navy: "bg-[#aab9ff]",
  sun: "bg-sun",
  green: "bg-[#6fd69a]",
  orange: "bg-[#f5a66b]",
  grey: "bg-[#9a9a9a]",
  blue: "bg-[#7cb8f0]",
  red: "bg-[#ff8f8f]",
};

/** The bell in the corner of Home: what needs doing, built from the bookings, guests and leads. */
export function Tasks({ tasks }: { tasks: Task[] }) {
  const [open, setOpen] = useState(false);
  const n = tasks.length;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={n ? `To do, ${n} ${n === 1 ? "task" : "tasks"}` : "To do, nothing waiting"}
        className="relative ml-auto flex size-11 shrink-0 items-center justify-center rounded-full border border-(--a-line) bg-(--a-panel) text-(--a-ink-2) transition-[transform,border-color] duration-200 hover:border-(--a-muted-2)/40 active:scale-95"
      >
        <Bell className="size-[18px]" strokeWidth={2} aria-hidden />
        {n > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1.5 text-[11px] font-semibold text-[#14204f] tabular-nums">
            {n > 99 ? "99+" : n}
          </span>
        )}
      </button>

      <Panel
        open={open}
        onClose={() => setOpen(false)}
        title="To do"
        subtitle={n ? `${n} waiting` : "Nothing waiting"}
      >
        {n === 0 ? (
          <p className="py-10 text-center text-[14px] text-(--a-muted-2)">All clear for now.</p>
        ) : (
          <ul className="-mx-2 space-y-1">
            {tasks.map((t) => (
              <li key={t.id}>
                <Link
                  href={t.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-(--a-hover)"
                >
                  <span aria-hidden className={`size-2 shrink-0 rounded-full ${DOT[t.tone]}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] leading-snug font-medium text-(--a-ink)">{t.title}</span>
                    <span className="block text-[12.5px] leading-snug text-(--a-muted-2)">{t.detail}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-(--a-faint)" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
