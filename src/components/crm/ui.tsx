"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tone } from "./model";

const TONES: Record<Tone, string> = {
  navy: "bg-[#e8ebf6] text-navy",
  sun: "bg-[#fdf1c7] text-[#7a5a00]",
  green: "bg-[#e3f4e8] text-[#17663a]",
  orange: "bg-[#fdebdd] text-[#9a4b12]",
  grey: "bg-[#efefef] text-[#5c5c5c]",
  blue: "bg-[#e4f0fb] text-[#1d5d99]",
  red: "bg-[#fbe4e4] text-[#a12a2a]",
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
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", key);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/20" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal
        className="relative flex h-full w-full max-w-[520px] flex-col bg-white shadow-[-20px_0_60px_-20px_rgb(0_0_0/0.3)] outline-none"
      >
        <div className="flex items-start gap-3 border-b border-[#ebebeb] px-6 py-5">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[19px] font-semibold tracking-[-0.01em] text-[#1a1a1a]">{title}</h2>
            {subtitle && <div className="mt-1 text-[13px] text-[#6b6b6b]">{subtitle}</div>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-md text-[#6b6b6b] hover:bg-[#f3f3f3]"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-[#ebebeb] px-6 py-3.5">{footer}</div>}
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
      <span className="mb-1 block text-[12px] font-medium text-[#6b6b6b]">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-9 w-full rounded-md border border-[#e2e2e2] bg-white px-2.5 text-[13.5px] text-[#1a1a1a] outline-none placeholder:text-[#ababab] focus:border-navy/50 focus:ring-2 focus:ring-navy/10";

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
        "inline-flex h-8 items-center gap-1.5 rounded-md border border-[#e5e5e5] bg-white px-3 text-[13px] font-medium text-[#3d3d3d] transition-colors hover:bg-[#f5f5f5] disabled:opacity-60",
        className,
      )}
    />
  );
}

/** Label / value rows in a record panel. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-[#f0f0f0] rounded-lg border border-[#ebebeb]">
      {rows.map(([k, val]) => (
        <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-3.5 py-2.5 text-[13px]">
          <dt className="text-[#7a7a7a]">{k}</dt>
          <dd className="min-w-0 break-words text-[#1a1a1a]">{val || <span className="text-[#b0b0b0]">Empty</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The page header inside the app: title, count, and actions. */
export function PageHead({ title, icon, children }: { title: string; icon: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[#ebebeb] px-5">
      <span className="flex size-7 items-center justify-center rounded-md bg-[#f3f3f3] text-[#4a4a4a]">{icon}</span>
      <h1 className="text-[15px] font-semibold text-[#1a1a1a]">{title}</h1>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}
