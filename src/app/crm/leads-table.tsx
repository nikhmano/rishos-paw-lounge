"use client";

import { useMemo, useState, useTransition } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { updateLead } from "./actions";
import { cn } from "@/lib/utils";

export type LeadRow = {
  _id: string;
  _creationTime: number;
  parentName: string;
  email: string;
  phone: string;
  petName: string;
  petType: string;
  petWeight?: string;
  status: string;
  visitAt?: number;
  visitLabel?: string;
  notes?: string;
  utmSource?: string;
  utmCampaign?: string;
  bookedAt?: number;
};

const STATUS: Record<string, { label: string; cls: string }> = {
  details: { label: "No slot yet: call back", cls: "bg-sun/30 text-navy-deep" },
  visit_booked: { label: "Visit booked", cls: "bg-navy text-white" },
  visited: { label: "Visited", cls: "bg-emerald-100 text-emerald-900" },
  stay_booked: { label: "Stay booked", cls: "bg-emerald-600 text-white" },
  no_show: { label: "No-show", cls: "bg-orange-100 text-orange-900" },
  lost: { label: "Lost", cls: "bg-stone-200 text-stone-700" },
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "details", label: "To call back" },
  { id: "upcoming", label: "Upcoming visits" },
  { id: "visited", label: "Visited" },
  { id: "stay_booked", label: "Stays" },
];

const fmt = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function LeadsTable({ leads }: { leads: LeadRow[] }) {
  const [filter, setFilter] = useState("all");
  const [pending, start] = useTransition();
  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    switch (filter) {
      case "details":
        return leads.filter((l) => l.status === "details");
      case "upcoming":
        return leads
          .filter((l) => l.status === "visit_booked" && (l.visitAt ?? 0) > now - 3 * 3_600_000)
          .sort((a, b) => (a.visitAt ?? 0) - (b.visitAt ?? 0));
      case "visited":
        return leads.filter((l) => l.status === "visited");
      case "stay_booked":
        return leads.filter((l) => l.status === "stay_booked");
      default:
        return leads;
    }
  }, [filter, leads, now]);

  const wa = (l: LeadRow) =>
    `https://wa.me/${l.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
      l.status === "details"
        ? `Hi ${l.parentName.split(" ")[0]}, this is Risho's Paw Lounge. You were booking a visit for ${l.petName}. When would suit you to come by?`
        : `Hi ${l.parentName.split(" ")[0]}, this is Risho's Paw Lounge confirming ${l.petName}'s visit on ${l.visitLabel}. See you then!`,
    )}`;

  return (
    <div className={cn("rounded-2xl bg-paper ring-1 ring-line", pending && "opacity-70")}>
      <div className="flex flex-wrap gap-2 border-b border-line p-4">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "min-h-10 rounded-full px-4 text-[14px] font-semibold transition-colors",
              filter === f.id ? "bg-navy text-white" : "bg-sand text-ink hover:bg-line",
            )}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto self-center text-[13px] text-muted-ink">{rows.length} shown</span>
      </div>

      {rows.length === 0 ? (
        <p className="p-10 text-center text-muted-ink">Nothing here yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((l) => (
            <li key={l._id} className="grid gap-4 p-5 md:grid-cols-12 md:items-center">
              <div className="md:col-span-3">
                <p className="font-semibold text-ink">
                  {l.petName} <span className="font-normal text-muted-ink">· {l.petType}{l.petWeight ? `, ${l.petWeight}` : ""}</span>
                </p>
                <p className="text-[14px] text-muted-ink">{l.parentName}</p>
              </div>
              <div className="text-[14px] md:col-span-3">
                <p className="text-ink">{l.visitLabel ?? "—"}</p>
                <p className="text-muted-ink">Came in {fmt(l._creationTime)}</p>
              </div>
              <div className="text-[13px] text-muted-ink md:col-span-2">
                {[l.utmSource, l.utmCampaign].filter(Boolean).join(" / ") || "Direct"}
              </div>
              <div className="md:col-span-2">
                <label className="sr-only" htmlFor={`s-${l._id}`}>Status</label>
                <select
                  id={`s-${l._id}`}
                  value={l.status}
                  onChange={(e) => start(() => updateLead(l._id, { status: e.target.value }))}
                  className={cn("h-10 w-full rounded-full border-0 px-3 text-[13px] font-semibold", STATUS[l.status]?.cls)}
                >
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 md:col-span-2 md:justify-end">
                <a href={`tel:${l.phone}`} aria-label={`Call ${l.parentName}`} className="btn btn-ghost min-h-10 px-3 text-navy">
                  <Phone className="size-4" aria-hidden />
                </a>
                <a href={wa(l)} target="_blank" rel="noopener" aria-label={`WhatsApp ${l.parentName}`} className="btn btn-navy min-h-10 px-3">
                  <MessageCircle className="size-4" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
