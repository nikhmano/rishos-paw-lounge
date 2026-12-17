"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUpAZ,
  ChevronDown,
  Columns3,
  Download,
  EyeOff,
  Filter,
  Maximize2,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------- types */

export type ColType = "text" | "number" | "date" | "enum";

export type Column<T> = {
  id: string;
  label: string;
  /** Starting width in px; the user can drag it wider. */
  width?: number;
  type?: ColType;
  /** Raw value used to sort and to filter by condition. Dates are ms. */
  value: (row: T) => string | number | undefined | null;
  /** Plain text: what "filter by values" lists, what Copy and CSV give. */
  text?: (row: T) => string;
  /** What the cell shows. Defaults to the text. */
  cell?: (row: T) => ReactNode;
  align?: "right";
  /** Starts hidden; the user can show it from Columns. */
  hidden?: boolean;
};

type Sort = { id: string; dir: "asc" | "desc" };
type Op = "contains" | "not_contains" | "is" | "empty" | "not_empty" | "gt" | "lt";
type Cond = { op: Op; arg: string };
type ColFilter = { values?: string[]; cond?: Cond };

const BLANK = "(Blanks)";
const ROWNUM = 46;

const OPS: Record<ColType, { op: Op; label: string }[]> = {
  text: [
    { op: "contains", label: "Text contains" },
    { op: "not_contains", label: "Text does not contain" },
    { op: "is", label: "Text is exactly" },
    { op: "empty", label: "Is empty" },
    { op: "not_empty", label: "Is not empty" },
  ],
  enum: [
    { op: "is", label: "Is" },
    { op: "empty", label: "Is empty" },
    { op: "not_empty", label: "Is not empty" },
  ],
  number: [
    { op: "gt", label: "Greater than" },
    { op: "lt", label: "Less than" },
    { op: "is", label: "Is equal to" },
    { op: "empty", label: "Is empty" },
    { op: "not_empty", label: "Is not empty" },
  ],
  date: [
    { op: "gt", label: "Date is after" },
    { op: "lt", label: "Date is before" },
    { op: "is", label: "Date is" },
    { op: "empty", label: "Is empty" },
    { op: "not_empty", label: "Is not empty" },
  ],
};

const IST = 330 * 60_000;
/** yyyy-mm-dd (India) → start of that day in ms */
const dayStart = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1) - IST;
};

/* ---------------------------------------------------------------- helpers */

function textOf<T>(c: Column<T>, r: T): string {
  if (c.text) return c.text(r);
  const v = c.value(r);
  return v === undefined || v === null ? "" : String(v);
}

function passCond<T>(c: Column<T>, r: T, cond: Cond): boolean {
  const raw = c.value(r);
  const txt = textOf(c, r).toLowerCase();
  const arg = cond.arg.trim().toLowerCase();
  const empty = raw === undefined || raw === null || raw === "";
  switch (cond.op) {
    case "empty":
      return empty;
    case "not_empty":
      return !empty;
    case "contains":
      return !arg || txt.includes(arg);
    case "not_contains":
      return !arg || !txt.includes(arg);
    case "is":
      if (!arg) return true;
      if (c.type === "number") return Number(raw) === Number(arg);
      if (c.type === "date") return !empty && Number(raw) >= dayStart(arg) && Number(raw) < dayStart(arg) + 86_400_000;
      return txt === arg;
    case "gt":
    case "lt": {
      if (!arg || empty) return !arg;
      const n = Number(raw);
      const a = c.type === "date" ? (cond.op === "gt" ? dayStart(arg) + 86_400_000 - 1 : dayStart(arg)) : Number(arg);
      return cond.op === "gt" ? n > a : n < a;
    }
  }
}

function compare(a: unknown, b: unknown) {
  const ea = a === undefined || a === null || a === "";
  const eb = b === undefined || b === null || b === "";
  if (ea && eb) return 0;
  if (ea) return 1; // blanks last, like Sheets
  if (eb) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en", { numeric: true, sensitivity: "base" });
}

function csvCell(s: string) {
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* ---------------------------------------------------------------- grid */

export function DataGrid<T>({
  rows,
  columns,
  rowId,
  onOpen,
  toolbar,
  fileName = "export",
  empty = "Nothing here yet.",
  pinFirst = true,
}: {
  rows: T[];
  columns: Column<T>[];
  rowId: (row: T) => string;
  onOpen?: (row: T) => void;
  /** Extra buttons at the right of the toolbar (e.g. New). */
  toolbar?: ReactNode;
  fileName?: string;
  empty?: string;
  pinFirst?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sorts, setSorts] = useState<Sort[]>([]);
  const [filters, setFilters] = useState<Record<string, ColFilter>>({});
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(columns.filter((c) => c.hidden).map((c) => c.id)));
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [colsOpen, setColsOpen] = useState(false);
  const [active, setActive] = useState<{ r: number; c: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const visible = columns.filter((c) => !hidden.has(c.id));
  const byId = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);

  const view = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = rows.filter((r) => {
      if (q && !columns.some((c) => textOf(c, r).toLowerCase().includes(q))) return false;
      for (const [id, f] of Object.entries(filters)) {
        const c = byId.get(id);
        if (!c) continue;
        if (f.values && !f.values.includes(textOf(c, r) || BLANK)) return false;
        if (f.cond && !passCond(c, r, f.cond)) return false;
      }
      return true;
    });
    if (sorts.length) {
      out = [...out].sort((a, b) => {
        for (const s of sorts) {
          const c = byId.get(s.id);
          if (!c) continue;
          const d = compare(c.value(a), c.value(b));
          if (d) return s.dir === "asc" ? d : -d;
        }
        return 0;
      });
    }
    return out;
  }, [rows, columns, byId, query, filters, sorts]);

  const widthOf = (c: Column<T>) => widths[c.id] ?? c.width ?? 160;

  const openMenu = (id: string, el: HTMLElement) => {
    const b = el.getBoundingClientRect();
    setMenu({ id, x: Math.min(b.left, window.innerWidth - 300), y: b.bottom + 4 });
  };

  const sortBy = (id: string, dir: "asc" | "desc", add = false) =>
    setSorts((s) => (add ? [...s.filter((x) => x.id !== id), { id, dir }] : [{ id, dir }]));

  const exportCsv = () => {
    const head = visible.map((c) => csvCell(c.label)).join(",");
    const body = view.map((r) => visible.map((c) => csvCell(textOf(c, r))).join(",")).join("\n");
    const blob = new Blob([`${head}\n${body}`], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${fileName}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!active || menu) return;
    const { r, c } = active;
    const moves: Record<string, [number, number]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
      Tab: [0, e.shiftKey ? -1 : 1],
    };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      setActive({
        r: Math.max(0, Math.min(view.length - 1, r + dr)),
        c: Math.max(0, Math.min(visible.length - 1, c + dc)),
      });
    } else if (e.key === "Enter" && onOpen && view[r]) {
      e.preventDefault();
      onOpen(view[r]);
    } else if (e.key === "Escape") {
      setActive(null);
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && view[r] && visible[c]) {
      e.preventDefault();
      navigator.clipboard?.writeText(textOf(visible[c], view[r]));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }
  };

  // Keep the active cell in view while moving with the keyboard.
  useEffect(() => {
    if (!active) return;
    wrapRef.current
      ?.querySelector(`[data-cell="${active.r}:${active.c}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  const activeFilters = Object.entries(filters);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-(--a-line) px-4 py-2.5">
        <label className="relative flex items-center">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-(--a-muted-2)" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-8 w-52 rounded-md border border-(--a-line) bg-(--a-bg) pr-2 pl-8 text-[13px] outline-none placeholder:text-(--a-faint) focus:border-navy/50 focus:ring-2 focus:ring-navy/10"
          />
        </label>

        {sorts.map((s, i) => (
          <Chip key={s.id} onRemove={() => setSorts((x) => x.filter((y) => y.id !== s.id))}>
            <ArrowDownWideNarrow className="size-3.5" aria-hidden />
            {i > 0 && <span className="text-(--a-muted-2)">then</span>}
            {byId.get(s.id)?.label}
            <button
              className="text-(--a-muted) underline-offset-2 hover:underline"
              onClick={() => sortBy(s.id, s.dir === "asc" ? "desc" : "asc", true)}
            >
              {s.dir === "asc" ? "A→Z" : "Z→A"}
            </button>
          </Chip>
        ))}

        {activeFilters.map(([id, f]) => {
          const c = byId.get(id);
          const desc = f.values
            ? f.values.length === 1
              ? f.values[0]
              : `${f.values.length} values`
            : `${OPS[c?.type ?? "text"].find((o) => o.op === f.cond?.op)?.label.toLowerCase()} ${f.cond?.arg ?? ""}`;
          return (
            <Chip
              key={id}
              onClick={(e) => openMenu(id, e.currentTarget)}
              onRemove={() =>
                setFilters((x) => {
                  const n = { ...x };
                  delete n[id];
                  return n;
                })
              }
            >
              <Filter className="size-3.5" aria-hidden />
              {c?.label}: <span className="max-w-40 truncate text-(--a-muted)">{desc}</span>
            </Chip>
          );
        })}

        <div className="ml-auto flex items-center gap-1.5">
          <div className="relative">
            <ToolButton onClick={() => setColsOpen((o) => !o)} aria-expanded={colsOpen}>
              <Columns3 className="size-3.5" aria-hidden /> Columns
            </ToolButton>
            {colsOpen && (
              <Popover onClose={() => setColsOpen(false)} className="right-0 top-9 w-56">
                <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-(--a-muted-2) uppercase">Show columns</p>
                <div className="max-h-72 overflow-auto pb-1">
                  {columns.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2.5 px-3 py-1.5 text-[13px] hover:bg-(--a-hover)">
                      <input
                        type="checkbox"
                        className="accent-navy"
                        checked={!hidden.has(c.id)}
                        onChange={() =>
                          setHidden((h) => {
                            const n = new Set(h);
                            if (n.has(c.id)) n.delete(c.id);
                            else n.add(c.id);
                            return n;
                          })
                        }
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </Popover>
            )}
          </div>
          <ToolButton onClick={exportCsv}>
            <Download className="size-3.5" aria-hidden /> CSV
          </ToolButton>
          {toolbar}
        </div>
      </div>

      {/* Sheet */}
      <div
        ref={wrapRef}
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="Rows"
        className="relative min-h-0 flex-1 overflow-auto outline-none"
      >
        <table
          className="table-fixed border-separate border-spacing-0 text-[13px] text-(--a-ink)"
          style={{ width: ROWNUM + visible.reduce((n, c) => n + widthOf(c), 0) + 40, minWidth: "100%" }}
        >
          <colgroup>
            <col style={{ width: ROWNUM }} />
            {visible.map((c) => (
              <col key={c.id} style={{ width: widthOf(c) }} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-30 h-9 border-r border-b border-(--a-line) bg-(--a-panel)" />
              {visible.map((c, ci) => {
                const sorted = sorts.find((s) => s.id === c.id);
                const filtered = !!filters[c.id];
                return (
                  <th
                    key={c.id}
                    style={pinFirst && ci === 0 ? { left: ROWNUM } : undefined}
                    className={cn(
                      "group sticky top-0 z-20 h-9 border-r border-b border-(--a-line) bg-(--a-panel) p-0 text-left font-medium text-(--a-muted)",
                      pinFirst && ci === 0 && "z-30",
                    )}
                  >
                    <button
                      onClick={(e) => openMenu(c.id, e.currentTarget)}
                      className={cn(
                        "flex h-9 w-full items-center gap-1.5 px-3 text-left hover:bg-(--a-hover)",
                        c.align === "right" && "justify-end",
                        (sorted || filtered) && "text-navy",
                      )}
                    >
                      <span className="truncate">{c.label}</span>
                      {sorted && (sorted.dir === "asc" ? <ArrowDownAZ className="size-3.5 shrink-0" /> : <ArrowUpAZ className="size-3.5 shrink-0" />)}
                      {filtered && <Filter className="size-3 shrink-0 fill-current" />}
                      <ChevronDown className="ml-auto size-3.5 shrink-0 opacity-0 group-hover:opacity-60" aria-hidden />
                    </button>
                    <Resizer onResize={(dx) => setWidths((w) => ({ ...w, [c.id]: Math.max(70, (w[c.id] ?? c.width ?? 160) + dx) }))} />
                  </th>
                );
              })}
              <th className="sticky top-0 z-20 border-b border-(--a-line) bg-(--a-panel)" />
            </tr>
          </thead>
          <tbody>
            {view.map((r, ri) => (
              <tr key={rowId(r)} className="group/row" onDoubleClick={() => onOpen?.(r)}>
                <td className="sticky left-0 z-10 h-9 border-r border-b border-(--a-line-soft) bg-(--a-panel) p-0 text-center text-[11.5px] text-(--a-faint) tabular-nums group-hover/row:bg-(--a-hover)">
                  {onOpen ? (
                    <button
                      onClick={() => onOpen(r)}
                      aria-label="Open record"
                      className="flex h-9 w-full items-center justify-center hover:text-navy"
                    >
                      <span className="group-hover/row:hidden">{ri + 1}</span>
                      <Maximize2 className="hidden size-3.5 group-hover/row:block" aria-hidden />
                    </button>
                  ) : (
                    ri + 1
                  )}
                </td>
                {visible.map((c, ci) => {
                  const isActive = active?.r === ri && active?.c === ci;
                  return (
                    <td
                      key={c.id}
                      data-cell={`${ri}:${ci}`}
                      onMouseDown={() => setActive({ r: ri, c: ci })}
                      style={pinFirst && ci === 0 ? { left: ROWNUM } : undefined}
                      className={cn(
                        "h-9 max-w-0 border-r border-b border-(--a-line-soft) bg-(--a-bg) px-3 whitespace-nowrap group-hover/row:bg-(--a-panel)",
                        pinFirst && ci === 0 && "sticky z-10 font-medium",
                        c.align === "right" && "text-right tabular-nums",
                        isActive && "relative bg-(--a-select) outline-2 -outline-offset-2 outline-navy group-hover/row:bg-(--a-select)",
                      )}
                    >
                      <div className="truncate">{c.cell ? c.cell(r) : textOf(c, r)}</div>
                    </td>
                  );
                })}
                <td className="border-b border-(--a-line-soft) bg-(--a-bg) group-hover/row:bg-(--a-panel)" />
              </tr>
            ))}
          </tbody>
        </table>
        {view.length === 0 && (
          <p className="px-6 py-16 text-center text-[13px] text-(--a-muted-2)">
            {rows.length ? "No rows match these filters." : empty}
          </p>
        )}
      </div>

      {/* Status bar */}
      <div className="flex h-8 shrink-0 items-center gap-4 border-t border-(--a-line) bg-(--a-panel) px-4 text-[12px] text-(--a-muted-2)">
        <span>
          {view.length === rows.length ? `${rows.length} rows` : `${view.length} of ${rows.length} rows`}
        </span>
        {(sorts.length > 0 || activeFilters.length > 0 || query) && (
          <button
            className="hover:text-navy"
            onClick={() => {
              setSorts([]);
              setFilters({});
              setQuery("");
            }}
          >
            Clear sort and filters
          </button>
        )}
        <span className="ml-auto hidden sm:inline">
          {copied ? "Copied" : "Click a cell, move with arrows, ⌘C to copy, Enter to open"}
        </span>
      </div>

      {menu && byId.get(menu.id) && (
        <ColumnMenu
          key={menu.id}
          column={byId.get(menu.id)!}
          rows={rows}
          at={menu}
          filter={filters[menu.id]}
          onClose={() => setMenu(null)}
          onSort={(dir) => {
            sortBy(menu.id, dir);
            setMenu(null);
          }}
          onHide={() => {
            setHidden((h) => new Set(h).add(menu.id));
            setMenu(null);
          }}
          onFilter={(f) => {
            setFilters((x) => {
              const n = { ...x };
              if (f) n[menu.id] = f;
              else delete n[menu.id];
              return n;
            });
            setActive(null);
            setMenu(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- column menu (Sheets-style) */

function ColumnMenu<T>({
  column: c,
  rows,
  at,
  filter,
  onClose,
  onSort,
  onHide,
  onFilter,
}: {
  column: Column<T>;
  rows: T[];
  at: { x: number; y: number };
  filter?: ColFilter;
  onClose: () => void;
  onSort: (dir: "asc" | "desc") => void;
  onHide: () => void;
  onFilter: (f: ColFilter | undefined) => void;
}) {
  const type = c.type ?? "text";
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const t = textOf(c, r) || BLANK;
      m.set(t, (m.get(t) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => compare(a[0] === BLANK ? "" : a[0], b[0] === BLANK ? "" : b[0]));
  }, [rows, c]);

  const [picked, setPicked] = useState<Set<string>>(() => new Set(filter?.values ?? counts.map(([k]) => k)));
  const [find, setFind] = useState("");
  const [op, setOp] = useState<Op | "">(filter?.cond?.op ?? "");
  const [arg, setArg] = useState(filter?.cond?.arg ?? "");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [onClose]);

  const shown = counts.filter(([k]) => k.toLowerCase().includes(find.toLowerCase()));
  const az = type === "number" ? ["1 → 9", "9 → 1"] : type === "date" ? ["Oldest first", "Newest first"] : ["A → Z", "Z → A"];

  const apply = () => {
    const all = picked.size === counts.length;
    const cond = op ? { op, arg } : undefined;
    onFilter(all && !cond ? undefined : { values: all ? undefined : [...picked], cond });
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`${c.label} column`}
      style={{ left: at.x, top: at.y }}
      className="fixed z-50 w-[288px] rounded-xl border border-(--a-line) bg-(--a-bg) py-1.5 text-[13px] text-(--a-ink) shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)]"
    >
      <MenuItem onClick={() => onSort("asc")} icon={<ArrowDownAZ className="size-4" />}>
        Sort {az[0]}
      </MenuItem>
      <MenuItem onClick={() => onSort("desc")} icon={<ArrowUpAZ className="size-4" />}>
        Sort {az[1]}
      </MenuItem>
      <MenuItem onClick={onHide} icon={<EyeOff className="size-4" />}>
        Hide column
      </MenuItem>
      <div className="my-1.5 border-t border-(--a-line-soft)" />

      <div className="px-3 pb-1">
        <p className="py-1 text-[11px] font-semibold tracking-wide text-(--a-muted-2) uppercase">Filter by condition</p>
        <select
          value={op}
          onChange={(e) => setOp(e.target.value as Op | "")}
          className="h-8 w-full rounded-md border border-(--a-line) bg-(--a-bg) px-2 text-[13px]"
        >
          <option value="">None</option>
          {OPS[type].map((o) => (
            <option key={o.op} value={o.op}>
              {o.label}
            </option>
          ))}
        </select>
        {op && op !== "empty" && op !== "not_empty" && (
          <input
            autoFocus
            type={type === "date" ? "date" : type === "number" ? "number" : "text"}
            value={arg}
            onChange={(e) => setArg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
            placeholder="Value"
            className="mt-1.5 h-8 w-full rounded-md border border-(--a-line) px-2 text-[13px] outline-none focus:border-navy/50"
          />
        )}
      </div>

      <div className="px-3 pt-2">
        <p className="py-1 text-[11px] font-semibold tracking-wide text-(--a-muted-2) uppercase">Filter by values</p>
        <div className="flex gap-3 pb-1.5 text-[12px] text-navy">
          <button onClick={() => setPicked(new Set(counts.map(([k]) => k)))} className="hover:underline">
            Select all
          </button>
          <button onClick={() => setPicked(new Set())} className="hover:underline">
            Clear
          </button>
        </div>
        <input
          value={find}
          onChange={(e) => setFind(e.target.value)}
          placeholder="Search values"
          className="h-8 w-full rounded-md border border-(--a-line) px-2 text-[13px] outline-none focus:border-navy/50"
        />
      </div>
      <div className="mx-3 mt-1.5 max-h-52 overflow-auto rounded-md border border-(--a-line-soft)">
        {shown.map(([k, n]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 px-2.5 py-1.5 hover:bg-(--a-hover)">
            <input
              type="checkbox"
              className="accent-navy"
              checked={picked.has(k)}
              onChange={() =>
                setPicked((p) => {
                  const n2 = new Set(p);
                  if (n2.has(k)) n2.delete(k);
                  else n2.add(k);
                  return n2;
                })
              }
            />
            <span className={cn("min-w-0 flex-1 truncate", k === BLANK && "text-(--a-muted-2) italic")}>{k}</span>
            <span className="text-[11.5px] text-(--a-faint) tabular-nums">{n}</span>
          </label>
        ))}
        {shown.length === 0 && <p className="px-2.5 py-3 text-[12px] text-(--a-muted-2)">No values</p>}
      </div>

      <div className="mt-2.5 flex justify-end gap-2 border-t border-(--a-line-soft) px-3 pt-2.5 pb-1">
        {filter && (
          <button onClick={() => onFilter(undefined)} className="mr-auto h-8 px-2 text-[13px] text-(--a-muted) hover:text-ink">
            Remove filter
          </button>
        )}
        <button onClick={onClose} className="h-8 rounded-md px-3 text-[13px] hover:bg-(--a-hover)">
          Cancel
        </button>
        <button onClick={apply} className="h-8 rounded-md bg-navy px-3.5 text-[13px] font-medium text-white hover:bg-navy-deep">
          OK
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- small parts */

function MenuItem({ children, icon, onClick }: { children: ReactNode; icon: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-8 w-full items-center gap-2.5 px-3 text-left hover:bg-(--a-hover)">
      <span className="text-(--a-muted)">{icon}</span>
      {children}
    </button>
  );
}

export function ToolButton({ className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) bg-(--a-bg) px-2.5 text-[13px] font-medium text-(--a-ink-2) transition-colors hover:bg-(--a-hover)",
        className,
      )}
    />
  );
}

function Chip({
  children,
  onRemove,
  onClick,
}: {
  children: ReactNode;
  onRemove: () => void;
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
}) {
  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md border border-navy/15 bg-(--a-select) pr-1 pl-2.5 text-[12.5px] font-medium text-navy",
        onClick && "cursor-pointer",
      )}
    >
      {children}
      <button
        aria-label="Remove"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="ml-0.5 flex size-6 items-center justify-center rounded hover:bg-navy/10"
      >
        <X className="size-3.5" />
      </button>
    </span>
  );
}

export function Popover({ children, onClose, className }: { children: ReactNode; onClose: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.parentElement?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 rounded-xl border border-(--a-line) bg-(--a-bg) py-1 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Resizer({ onResize }: { onResize: (dx: number) => void }) {
  return (
    <span
      aria-hidden
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        let x = e.clientX;
        const move = (ev: PointerEvent) => {
          onResize(ev.clientX - x);
          x = ev.clientX;
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
      className="absolute top-0 right-[-3px] z-10 h-full w-1.5 cursor-col-resize hover:bg-navy/30"
    />
  );
}
