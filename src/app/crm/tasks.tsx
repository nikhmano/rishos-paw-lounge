"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  Bell,
  Check,
  Phone,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TEAM, memberById } from "@/components/crm/team";
import type { Tone } from "@/components/crm/model";
import { markTask } from "./actions";

export type Task = {
  key: string;
  kind: "guest" | "lead" | "money";
  tone: Tone;
  title: string;
  detail: string;
  href?: string;
  phone?: string;
  assignedTo?: string;
  assignedBy?: string;
  doneAt?: number;
  doneBy?: string;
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

const firstName = (id?: string) => (id ? (memberById(id)?.name ?? id) : "");
const OPEN_MS = 460;

type Change = {
  done?: boolean;
  deleted?: boolean;
  assignedTo?: string | null;
  at?: number;
};

/**
 * The bell in the corner of Home. It opens a full-screen To do sheet that grows out of the bell;
 * the close cross sits exactly where the bell was. Ticked items wait in the archive for 24 hours.
 */
export function Tasks({
  open: items,
  archive,
  full,
  me,
  now,
}: {
  open: Task[];
  archive: Task[];
  full: boolean;
  me: string;
  now: number;
}) {
  const bell = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">(
    "closed",
  );
  const [at, setAt] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [view, setView] = useState<"todo" | "archive">("todo");
  const [local, setLocal] = useState<Record<string, Change>>({});
  const [picking, setPicking] = useState<string | null>(null);
  // Ticking plays out in two beats: the line scratches through, then the card folds away.
  const [leaving, setLeaving] = useState<Record<string, "strike" | "fold">>({});
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  // Lay local changes over what the server sent, so a tick shows at once.
  const todo = items
    .filter((t) => !local[t.key]?.done && !local[t.key]?.deleted)
    .map((t) =>
      local[t.key] && "assignedTo" in local[t.key]
        ? {
            ...t,
            assignedTo: local[t.key].assignedTo ?? undefined,
            assignedBy: me,
          }
        : t,
    );
  const ticked = [
    ...items
      .filter((t) => local[t.key]?.done)
      .map((t) => ({ ...t, doneAt: local[t.key]?.at ?? now, doneBy: me })),
    ...archive.filter(
      (t) => local[t.key]?.done !== false && !local[t.key]?.deleted,
    ),
  ];
  const n = todo.length;

  function show() {
    const r = bell.current?.getBoundingClientRect();
    if (!r) return;
    setAt({ x: r.left, y: r.top, w: r.width, h: r.height });
    setPhase("opening");
  }
  function hide() {
    setPicking(null);
    setPhase("closing");
  }

  useLayoutEffect(() => {
    if (phase === "opening") {
      const id = requestAnimationFrame(() =>
        requestAnimationFrame(() => setPhase("open")),
      );
      return () => cancelAnimationFrame(id);
    }
    if (phase === "closing") {
      const id = window.setTimeout(() => setPhase("closed"), OPEN_MS);
      return () => window.clearTimeout(id);
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== "open") return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [phase]);

  function tick(t: Task) {
    if (leaving[t.key]) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return act(t, { done: true });
    setLeaving((l) => ({ ...l, [t.key]: "strike" }));
    window.setTimeout(
      () => setLeaving((l) => ({ ...l, [t.key]: "fold" })),
      520,
    );
    window.setTimeout(() => {
      act(t, { done: true });
      setLeaving((l) => {
        const next = { ...l };
        delete next[t.key];
        return next;
      });
    }, 900);
  }

  function act(t: Task, change: Change) {
    setError(null);
    setPicking(null);
    setLocal((l) => ({
      ...l,
      [t.key]: { ...l[t.key], ...change, at: Date.now() },
    }));
    start(async () => {
      const res = await markTask(t.key, {
        done: change.done,
        deleted: change.deleted,
        assignedTo: change.assignedTo,
        ...(change.done ? { title: t.title, detail: t.detail } : {}),
      });
      if (!res.ok) {
        setError(res.error);
        setLocal((l) => {
          const next = { ...l };
          delete next[t.key];
          return next;
        });
      }
    });
  }

  const shown = phase !== "closed";
  const grown = phase === "open";
  const cx = at ? at.x + at.w / 2 : 0;
  const cy = at ? at.y + at.h / 2 : 0;

  return (
    <>
      <button
        ref={bell}
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-expanded={shown}
        aria-label={n ? `To do, ${n} waiting` : "To do, nothing waiting"}
        className="relative ml-auto flex size-11 shrink-0 items-center justify-center rounded-full border border-(--a-line) bg-(--a-panel) text-(--a-ink-2) transition-[transform,border-color] duration-200 hover:border-(--a-muted-2)/40 active:scale-95"
      >
        <Bell className="size-[18px]" strokeWidth={2} aria-hidden />
        {n > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1.5 text-[11px] font-semibold text-[#14204f] tabular-nums">
            {n > 99 ? "99+" : n}
          </span>
        )}
      </button>

      {shown && at && (
        <div
          role="dialog"
          aria-modal
          aria-label="To do"
          className="fixed inset-0 z-[70]"
        >
          {/* The sheet grows out of the bell */}
          <div
            className="absolute inset-0 overflow-hidden bg-(--a-bg) motion-safe:transition-[clip-path] motion-safe:duration-[460ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              clipPath: grown
                ? `circle(150% at ${cx}px ${cy}px)`
                : `circle(${at.w / 2}px at ${cx}px ${cy}px)`,
            }}
          >
            <div
              className={cn(
                "mx-auto flex h-full w-full max-w-[640px] flex-col px-5 motion-safe:transition-[opacity,transform] motion-safe:duration-300",
                grown
                  ? "translate-y-0 opacity-100 motion-safe:delay-150"
                  : "translate-y-2 opacity-0",
              )}
            >
              {/* Same height and top as the Home header, so the cross lands on the bell */}
              <div
                className="flex shrink-0 items-center gap-3 pr-14"
                style={{
                  paddingTop: Math.max(0, at.y - 4),
                  minHeight: at.y + at.h + 4,
                }}
              >
                <div className="min-w-0">
                  <h2 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">
                    To do
                  </h2>
                  <p className="text-[13px] text-(--a-muted-2)">
                    {n ? `${n} waiting` : "Nothing waiting"}
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="To do or archive"
                className="mt-5 flex shrink-0 gap-1 rounded-lg border border-(--a-line) bg-(--a-panel) p-0.5"
              >
                {(
                  [
                    ["todo", "To do", n],
                    ["archive", "Archive", ticked.length],
                  ] as const
                ).map(([id, label, count]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={view === id}
                    onClick={() => setView(id)}
                    className={cn(
                      "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md text-[13.5px] font-medium transition-colors",
                      view === id
                        ? "bg-(--a-active) text-(--a-ink)"
                        : "text-(--a-muted-2) hover:text-(--a-ink)",
                    )}
                  >
                    {label}
                    <span className="text-(--a-faint) tabular-nums">
                      {count}
                    </span>
                  </button>
                ))}
              </div>

              {error && (
                <p className="mt-3 text-[13px] text-[#ff8f8f]">{error}</p>
              )}

              <div className="-mx-5 mt-3 min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-5 pb-10">
                {view === "todo" ? (
                  todo.length === 0 ? (
                    <p className="py-16 text-center text-[14px] text-(--a-muted-2)">
                      All clear for now.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {todo.map((t, i) => (
                        <li
                          key={t.key}
                          className={cn(
                            "grid rounded-xl border bg-(--a-panel) transition-[grid-template-rows,opacity,margin,border-color] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:animate-[task-in_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
                            leaving[t.key] === "fold"
                              ? "grid-rows-[0fr] border-transparent opacity-0"
                              : "grid-rows-[1fr] border-(--a-line)",
                          )}
                          style={{
                            animationDelay: `${160 + Math.min(i, 8) * 40}ms`,
                            ...(leaving[t.key] === "fold"
                              ? { marginTop: 0 }
                              : {}),
                          }}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="p-3.5">
                              <div className="flex items-start gap-3">
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={Boolean(leaving[t.key])}
                                  aria-label={`Done: ${t.title}`}
                                  onClick={() => tick(t)}
                                  className="group -m-1.5 flex size-11 shrink-0 items-center justify-center"
                                >
                                  <span
                                    className={cn(
                                      "flex size-6 items-center justify-center rounded-md border-[1.5px] transition-[background-color,border-color,transform] duration-200",
                                      leaving[t.key]
                                        ? "scale-110 border-sun bg-sun"
                                        : "border-(--a-muted-2) group-hover:border-sun group-active:scale-90",
                                    )}
                                  >
                                    <Check
                                      className={cn(
                                        "size-3.5 transition-opacity",
                                        leaving[t.key]
                                          ? "text-[#14204f] opacity-100"
                                          : "text-sun opacity-0 group-hover:opacity-60",
                                      )}
                                      strokeWidth={3}
                                      aria-hidden
                                    />
                                  </span>
                                </button>
                                <div className="min-w-0 flex-1 pt-0.5">
                                  <p className="flex items-center gap-2 text-[14.5px] leading-snug font-medium text-(--a-ink)">
                                    <span
                                      aria-hidden
                                      className={`size-2 shrink-0 rounded-full ${DOT[t.tone]}`}
                                    />
                                    <span
                                      className={cn(
                                        "relative transition-colors duration-300",
                                        leaving[t.key] && "text-(--a-muted-2)",
                                      )}
                                    >
                                      {t.title}
                                      {/* The scratch: a line drawn left to right through the words */}
                                      <span
                                        aria-hidden
                                        className={cn(
                                          "absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 rounded-full bg-sun transition-transform duration-[420ms] ease-[cubic-bezier(0.65,0,0.35,1)]",
                                          leaving[t.key]
                                            ? "scale-x-100"
                                            : "scale-x-0",
                                        )}
                                      />
                                    </span>
                                  </p>
                                  <p
                                    className={cn(
                                      "mt-0.5 text-[12.5px] leading-snug text-(--a-muted-2) transition-opacity duration-300",
                                      leaving[t.key] && "opacity-50",
                                    )}
                                  >
                                    {t.detail}
                                  </p>
                                  {t.assignedTo && (
                                    <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-(--a-active) px-2 py-0.5 text-[11.5px] text-(--a-ink-2)">
                                      {t.assignedTo === me
                                        ? "For you"
                                        : `For ${firstName(t.assignedTo)}`}
                                      {t.assignedBy &&
                                      t.assignedBy !== t.assignedTo
                                        ? ` · from ${firstName(t.assignedBy)}`
                                        : ""}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="mt-3 flex flex-wrap gap-2 pl-11">
                                {t.href && (
                                  <Link
                                    href={t.href}
                                    onClick={hide}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-(--a-line) px-3 text-[12.5px] font-medium text-(--a-ink) transition-colors hover:bg-(--a-hover)"
                                  >
                                    <ArrowUpRight
                                      className="size-3.5"
                                      aria-hidden
                                    />
                                    {t.kind === "lead"
                                      ? "Go to the lead"
                                      : t.kind === "money"
                                        ? "Open bookings"
                                        : "Open guest"}
                                  </Link>
                                )}
                                {t.phone && (
                                  <a
                                    href={`tel:${t.phone}`}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-(--a-line) px-3 text-[12.5px] font-medium text-(--a-ink) transition-colors hover:bg-(--a-hover)"
                                  >
                                    <Phone className="size-3.5" aria-hidden />
                                    Call
                                  </a>
                                )}
                                {full && (
                                  <>
                                    <button
                                      type="button"
                                      aria-expanded={picking === t.key}
                                      onClick={() =>
                                        setPicking((p) =>
                                          p === t.key ? null : t.key,
                                        )
                                      }
                                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-(--a-line) px-3 text-[12.5px] font-medium text-(--a-ink) transition-colors hover:bg-(--a-hover)"
                                    >
                                      <UserPlus
                                        className="size-3.5"
                                        aria-hidden
                                      />
                                      {t.assignedTo
                                        ? "Reassign"
                                        : "Assign task"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => act(t, { deleted: true })}
                                      className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium text-[#ff8f8f] transition-colors hover:bg-[#3a1717]"
                                    >
                                      <Trash2
                                        className="size-3.5"
                                        aria-hidden
                                      />
                                      Delete
                                    </button>
                                  </>
                                )}
                              </div>

                              {picking === t.key && (
                                <div className="mt-3 flex flex-wrap gap-1.5 pl-11 motion-safe:animate-[task-in_220ms_ease-out_both]">
                                  {TEAM.filter((m) => m.id !== me).map((m) => (
                                    <button
                                      key={m.id}
                                      type="button"
                                      aria-pressed={t.assignedTo === m.id}
                                      onClick={() =>
                                        act(t, { assignedTo: m.id })
                                      }
                                      className={cn(
                                        "h-9 rounded-full border px-3.5 text-[12.5px] font-medium transition-colors",
                                        t.assignedTo === m.id
                                          ? "border-sun bg-sun text-[#14204f]"
                                          : "border-(--a-line) text-(--a-ink-2) hover:border-(--a-muted-2)/50",
                                      )}
                                    >
                                      {m.name}
                                    </button>
                                  ))}
                                  {t.assignedTo && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        act(t, { assignedTo: null })
                                      }
                                      className="h-9 rounded-full px-3 text-[12.5px] text-(--a-muted-2) hover:text-(--a-ink)"
                                    >
                                      Unassign
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )
                ) : ticked.length === 0 ? (
                  <p className="py-16 text-center text-[14px] text-(--a-muted-2)">
                    Ticked items wait here for 24 hours, then they are deleted.
                  </p>
                ) : (
                  <>
                    <p className="mb-2 flex items-center gap-1.5 text-[12px] text-(--a-faint)">
                      <Archive className="size-3.5" aria-hidden />
                      Deleted for good 24 hours after they were ticked.
                    </p>
                    <ul className="space-y-2">
                      {ticked.map((t) => (
                        <li
                          key={t.key}
                          className="flex items-start gap-3 rounded-xl border border-(--a-line) p-3.5"
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked
                            aria-label={`Not done: ${t.title}`}
                            onClick={() => act(t, { done: false })}
                            className="-m-1.5 flex size-11 shrink-0 items-center justify-center"
                          >
                            <span className="flex size-6 items-center justify-center rounded-md bg-sun">
                              <Check
                                className="size-3.5 text-[#14204f]"
                                strokeWidth={3}
                                aria-hidden
                              />
                            </span>
                          </button>
                          <div className="min-w-0 flex-1 pt-0.5">
                            <p className="text-[14.5px] leading-snug text-(--a-muted) line-through decoration-(--a-faint)">
                              {t.title}
                            </p>
                            <p className="mt-0.5 text-[12.5px] text-(--a-faint)">
                              {[
                                t.doneBy &&
                                  `Ticked by ${t.doneBy === me ? "you" : firstName(t.doneBy)}`,
                                t.doneAt && leftIn(t.doneAt, now),
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* The cross takes the bell's exact place */}
          <button
            type="button"
            onClick={hide}
            aria-label="Close To do"
            className="fixed z-[71] flex items-center justify-center rounded-full border border-(--a-line) bg-(--a-panel) text-(--a-ink) active:scale-95"
            style={{ left: at.x, top: at.y, width: at.w, height: at.h }}
          >
            <X
              className={cn(
                "size-[18px] motion-safe:transition-transform motion-safe:duration-300",
                grown ? "rotate-0" : "-rotate-90",
              )}
              strokeWidth={2}
              aria-hidden
            />
          </button>
        </div>
      )}
    </>
  );
}

/** "Deleted in 21 h" for an item ticked at `doneAt`. */
function leftIn(doneAt: number, now: number) {
  const ms = doneAt + 86_400_000 - now;
  const h = Math.max(0, Math.ceil(ms / 3_600_000));
  return h <= 1 ? "deleted within the hour" : `deleted in ${h} h`;
}
