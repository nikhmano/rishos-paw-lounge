"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tone } from "./model";

const TONES: Record<Tone, string> = {
  navy: "bg-[#1e2650] text-[#aab9ff]",
  sun: "bg-[#382e0e] text-[#f6c11d]",
  green: "bg-[#12301f] text-[#6fd69a]",
  orange: "bg-[#3a2212] text-[#f5a66b]",
  grey: "bg-[#1c1c1e] text-[#b4b6bb]",
  blue: "bg-[#132a40] text-[#7cb8f0]",
  red: "bg-[#3a1717] text-[#ff8f8f]",
};
const DOTS: Record<Tone, string> = {
  navy: "bg-navy",
  sun: "bg-[#d9a600]",
  green: "bg-[#22a05a]",
  orange: "bg-[#e07b2e]",
  grey: "bg-[#9a9a9a]",
  blue: "bg-[#3b86d1]",
  red: "bg-[#d24545]",
};

/** Attio-style tag: soft fill, small dot. */
export function Tag({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-[12px] font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOTS[tone])} aria-hidden />
      {children}
    </span>
  );
}

/** A record panel that slides in from the right, like opening a row in Attio. */
export function Panel({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The panel slides out before the parent removes it.
  const [closing, setClosing] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setClosing(false);
  }
  const close = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    window.setTimeout(onClose, 280);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    // Escape closes only the panel on top (a payment screen over a lead closes, the lead stays).
    const key = (e: KeyboardEvent) => {
      const dialogs = document.querySelectorAll("[role=dialog]");
      if (e.key === "Escape" && dialogs[dialogs.length - 1] === ref.current) close();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, close]);

  // Focus the panel once when it opens (not on every re-render, or typing inside would lose focus).
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        aria-label="Close"
        onClick={close}
        className={cn(
          "absolute inset-0 bg-black/40 motion-safe:animate-[fade-in_320ms_ease-out_both]",
          closing && "opacity-0 transition-opacity duration-[280ms]",
        )}
      />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal
        className={cn(
          "relative flex h-full w-full max-w-[520px] flex-col bg-(--a-bg) shadow-[-20px_0_60px_-20px_rgb(0_0_0/0.5)] outline-none",
          closing
            ? "motion-safe:animate-[panel-out_280ms_cubic-bezier(0.4,0,1,1)_both]"
            : "motion-safe:animate-[panel-in_460ms_cubic-bezier(0.32,0.72,0,1)_both]",
        )}
      >
        <div className="flex items-start gap-3 border-b border-(--a-line) px-6 py-5">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[19px] font-semibold tracking-[-0.01em] text-(--a-ink)">{title}</h2>
            {subtitle && <div className="mt-1 text-[13px] text-(--a-muted)">{subtitle}</div>}
          </div>
          <button
            onClick={close}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-md text-(--a-muted) hover:bg-(--a-hover)"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-6 py-5 motion-safe:animate-[panel-body_520ms_cubic-bezier(0.22,1,0.36,1)_120ms_both]">
          {children}
        </div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-(--a-line) px-6 py-3.5 motion-safe:animate-[panel-body_520ms_cubic-bezier(0.22,1,0.36,1)_200ms_both]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-[12px] font-medium text-(--a-muted)">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-9 w-full rounded-md border border-(--a-line) bg-(--a-bg) px-2.5 text-[13.5px] text-(--a-ink) outline-none placeholder:text-(--a-faint) focus:border-navy/50 focus:ring-2 focus:ring-navy/10";

export function PrimaryButton({ className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md bg-navy px-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-deep disabled:opacity-60",
        className,
      )}
    />
  );
}

export function GhostButton({ className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) bg-(--a-bg) px-3 text-[13px] font-medium text-(--a-ink-2) transition-colors hover:bg-(--a-hover) disabled:opacity-60",
        className,
      )}
    />
  );
}

/** Label / value rows in a record panel. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-(--a-line-soft) rounded-lg border border-(--a-line)">
      {rows.map(([k, val]) => (
        <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-3.5 py-2.5 text-[13px]">
          <dt className="text-(--a-muted-2)">{k}</dt>
          <dd className="min-w-0 break-words text-(--a-ink)">{val || <span className="text-(--a-faint)">Empty</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The page header inside the app: title, count, and actions. */
export function PageHead({ title, icon, children }: { title: string; icon: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b border-(--a-line) px-5">
      <span className="flex size-7 items-center justify-center rounded-md bg-(--a-hover) text-(--a-ink-2)">{icon}</span>
      <h1 className="text-[15px] font-semibold text-(--a-ink)">{title}</h1>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}
