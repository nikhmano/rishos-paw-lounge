"use client";

import { cn } from "@/lib/utils";
import { hello, useMyName } from "@/components/crm/access";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, MessageCircle, PawPrint, Pencil, Phone, X } from "lucide-react";
import { DataGrid, type Column } from "@/components/crm/data-grid";
import { Facts, GhostButton, Panel, Tag, inputCls } from "@/components/crm/ui";
import {
  IST,
  LEAD_STATUS,
  PET_TYPE,
  cameAt,
  callBy,
  fmtDateTime,
  sourceOf,
  type Lead,
  waLink,
} from "@/components/crm/model";
import { EditLead } from "./edit-lead";
import { CallTimer } from "./call-timer";
import { CollectPayment } from "./collect-payment";
import { AddToLounge } from "./add-to-lounge";
import { markCalled, updateLead } from "../actions";
import { PhoneList, SheetOrCards } from "@/components/crm/phone-list";

const source = sourceOf;

export function LeadsView({
  leads,
  now,
  initialOpen,
}: {
  leads: Lead[];
  now: number;
  initialOpen?: string;
}) {
  const me = useMyName();
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  // A new ?open= (after Add lead, or from a notification) opens that lead even if this screen is already up.
  const [seenOpen, setSeenOpen] = useState(initialOpen);
  if (initialOpen !== seenOpen) {
    setSeenOpen(initialOpen);
    if (initialOpen) setOpenId(initialOpen);
  }
  const [, start] = useTransition();
  // Leaving for Guests closes the lead first (this screen keeps its state while you're away, so an
  // open panel used to greet you again on the way back).
  const open = leads.find((l) => l._id === openId) ?? null;

  const setStatus = (l: Lead, status: string) =>
    start(async () => {
      const r = await updateLead(l._id, { status });
      if (!r.ok) toast.error(r.error);
    });

  const columns = useMemo<Column<Lead>[]>(
    () => [
      {
        id: "pet",
        label: "Pet",
        width: 170,
        value: (l) => l.petName,
        cell: (l) => (
          <span className="flex items-center gap-2">
            <span className="flex size-5 shrink-0 items-center justify-center rounded bg-sun/15 text-[10px] font-bold text-sun uppercase">
              {l.petName.slice(0, 1)}
            </span>
            <span className="truncate">{l.petName}</span>
          </span>
        ),
      },
      {
        id: "call",
        label: "Call within",
        width: 150,
        value: (l) => callBy(l, now) ?? Infinity,
        text: (l) => (callBy(l, now) !== null ? "Waiting" : ""),
        cell: (l) =>
          callBy(l, now) !== null ? (
            <CallTimer by={callBy(l, now)!} now={now} />
          ) : null,
      },
      { id: "parent", label: "Parent", width: 160, value: (l) => l.parentName },
      {
        id: "status",
        label: "Status",
        width: 150,
        type: "enum",
        value: (l) => Object.keys(LEAD_STATUS).indexOf(l.status),
        text: (l) => LEAD_STATUS[l.status]?.label ?? l.status,
        cell: (l) => (
          <span className="relative inline-flex">
            <Tag tone={LEAD_STATUS[l.status]?.tone ?? "grey"}>
              {LEAD_STATUS[l.status]?.label ?? l.status}
            </Tag>
            <select
              aria-label={`Status for ${l.petName}`}
              value={l.status}
              onChange={(e) => setStatus(l, e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {Object.entries(LEAD_STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </span>
        ),
      },
      {
        id: "visit",
        label: "Visit",
        width: 150,
        type: "date",
        value: (l) => l.visitAt,
        text: (l) => (l.visitAt ? fmtDateTime(l.visitAt) : ""),
      },
      { id: "phone", label: "Phone", width: 140, value: (l) => l.phone },
      { id: "email", label: "Email", width: 200, value: (l) => l.email },
      {
        id: "type",
        label: "Pet type",
        width: 100,
        type: "enum",
        value: (l) => PET_TYPE[l.petType] ?? l.petType,
      },
      { id: "weight", label: "Weight", width: 100, value: (l) => l.petWeight },
      {
        id: "source",
        label: "Source",
        width: 120,
        type: "enum",
        value: source,
      },
      {
        id: "campaign",
        label: "Campaign",
        width: 160,
        type: "enum",
        value: (l) => l.utmCampaign,
      },
      {
        id: "page",
        label: "Landing page",
        width: 130,
        type: "enum",
        value: (l) => l.page,
      },
      {
        id: "created",
        label: "Came in",
        width: 150,
        type: "date",
        value: (l) => cameAt(l),
        text: (l) => fmtDateTime(cameAt(l)),
      },
      {
        id: "guest",
        label: "In Lounge",
        width: 100,
        type: "enum",
        value: (l) => (l.petId ? "Yes" : "No"),
      },
      { id: "notes", label: "Notes", width: 240, value: (l) => l.notes },
      {
        id: "medium",
        label: "Medium",
        width: 110,
        type: "enum",
        value: (l) => l.utmMedium,
        hidden: true,
      },
      {
        id: "ad",
        label: "Ad",
        width: 160,
        type: "enum",
        value: (l) => l.utmContent,
        hidden: true,
      },
      {
        id: "updated",
        label: "Last change",
        width: 150,
        type: "date",
        value: (l) => l.updatedAt,
        text: (l) => fmtDateTime(l.updatedAt),
        hidden: true,
      },
    ],
    [now],
  );

  // Month numbers, India time.
  const d = new Date(now + IST);
  const monthStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - IST;
  const monthName = d.toLocaleDateString("en-IN", {
    month: "long",
    timeZone: "UTC",
  });
  const counted = leads.filter(
    (l) => l.bookedAt && l.bookedAt >= monthStart,
  ).length;
  const toCall = leads.filter((l) => l.status === "details").length;
  const upcoming = leads.filter(
    (l) => l.status === "visit_booked" && (l.visitAt ?? 0) > now,
  ).length;
  const stays = leads.filter(
    (l) => l.status === "stay_booked" && l.updatedAt >= monthStart,
  ).length;

  // Who to contact first: parents waiting for a call, then visits soonest first, then no-shows
  // to rebook, visits whose time has passed, parents who visited but haven't booked a stay.
  // Booked stays and lost leads sink to the bottom.
  // A lead added to the Lounge as a guest now lives in Guests; it still counts in the numbers above.
  const ordered = leads
    .filter((l) => !l.petId)
    .sort((a, b) => {
      const rank = (l: Lead) =>
        callBy(l, now) !== null
          ? -1
          : l.status === "details"
            ? 0
            : l.status === "visit_booked" && (l.visitAt ?? 0) >= now
              ? 1
              : l.status === "no_show"
                ? 2
                : l.status === "visit_booked"
                  ? 3
                  : l.status === "visited"
                    ? 4
                    : l.status === "stay_booked"
                      ? 5
                      : 6;
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      // Upcoming visits: soonest first. Everything else: newest first.
      if (ra === 1) return (a.visitAt ?? 0) - (b.visitAt ?? 0);
      return cameAt(b) - cameAt(a);
    });

  return (
    <>
      <div className="grid shrink-0 grid-cols-4 border-b border-(--a-line)">
        <Stat
          label="Visits booked"
          wide={`${monthName}: visits booked`}
          value={counted}
        />
        <Stat
          label="To call back"
          value={toCall}
          hint="Gave details, no slot yet"
        />
        <Stat label="Coming up" wide="Visits coming up" value={upcoming} />
        <Stat
          label="Stays"
          wide={`Stays booked in ${monthName}`}
          value={stays}
        />
      </div>

      <SheetOrCards
        sheet={
          <DataGrid
            rows={ordered}
            columns={columns}
            rowId={(l) => l._id}
            onOpen={(l) => setOpenId(l._id)}
            fileName="leads"
            empty="No leads yet. They appear here the moment someone fills the form."
          />
        }
        cards={
          <PhoneList
            rows={ordered}
            rowId={(l) => l._id}
            onOpen={(l) => setOpenId(l._id)}
            placeholder="Search pets, parents, phones"
            search={(l) =>
              [l.petName, l.parentName, l.phone, l.email]
                .filter(Boolean)
                .join(" ")
            }
            empty="No leads here yet."
            chips={[
              { id: "all", label: "All", test: () => true },
              {
                id: "call",
                label: "To call back",
                test: (l) => l.status === "details",
              },
              {
                id: "visit",
                label: "Visit booked",
                test: (l) => l.status === "visit_booked",
              },
              {
                id: "stay",
                label: "Stay booked",
                test: (l) => l.status === "stay_booked",
              },
            ]}
            card={(l) => (
              <div>
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sun/15 text-[15px] font-bold text-sun uppercase">
                    {l.petName.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2">
                      <span className="truncate text-[16px] font-semibold">
                        {l.petName}
                      </span>
                      <Tag tone={LEAD_STATUS[l.status]?.tone ?? "grey"}>
                        {LEAD_STATUS[l.status]?.label ?? l.status}
                      </Tag>
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-(--a-muted-2)">
                      {[l.parentName, PET_TYPE[l.petType] ?? l.petType]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {l.visitAt && (
                      <p className="mt-1.5 text-[12.5px] text-(--a-muted)">
                        Visit: {fmtDateTime(l.visitAt)}
                      </p>
                    )}
                    {callBy(l, now) !== null && (
                      <CallTimer
                        by={callBy(l, now)!}
                        now={now}
                        className="mt-2"
                      />
                    )}
                  </div>
                </div>
                {l.phone && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${l.phone}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        void markCalled(l._id);
                      }}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-(--a-line) text-[14px] font-medium"
                    >
                      <Phone className="size-4" /> Call
                    </a>
                    <a
                      href={waLink(l.phone, hello(me))}
                      onClick={(e) => {
                        e.stopPropagation();
                        void markCalled(l._id);
                      }}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-(--a-line) text-[14px] font-medium"
                    >
                      <MessageCircle className="size-4" /> WhatsApp
                    </a>
                  </div>
                )}
              </div>
            )}
          />
        }
      />

      <LeadPanel lead={open} now={now} onClose={() => setOpenId(null)} />
    </>
  );
}

/** Short label on a phone, the full one on a laptop. */
function Stat({
  label,
  wide,
  value,
  hint,
}: {
  label: string;
  wide?: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0 border-r border-(--a-line) px-3 py-2 last:border-r-0 @3xl:px-5 @3xl:py-3.5">
      <p className="truncate text-[11px] font-medium text-(--a-muted-2) @3xl:text-[12px]">
        <span className="@3xl:hidden">{label}</span>
        <span className="hidden @3xl:inline">{wide ?? label}</span>
      </p>
      <p className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-(--a-ink) tabular-nums @3xl:mt-0.5 @3xl:text-[22px]">
        {value}
      </p>
      {hint && (
        <p className="hidden text-[11.5px] text-(--a-faint) @3xl:block">
          {hint}
        </p>
      )}
    </div>
  );
}

function LeadPanel({
  lead,
  now,
  onClose,
}: {
  lead: Lead | null;
  now: number;
  onClose: () => void;
}) {
  const me = useMyName();
  const [notes, setNotes] = useState(lead?.notes ?? "");
  const [shownFor, setShownFor] = useState(lead?._id);
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [added, setAdded] = useState(false);

  // Reset the notes box and leave editing when another lead is opened.
  if (lead?._id !== shownFor) {
    setShownFor(lead?._id);
    setNotes(lead?.notes ?? "");
    setEditing(false);
  }
  if (!lead) return null;

  const message =
    lead.status === "details"
      ? `${hello(me)} You were booking a visit for ${lead.petName}. When would suit you to come by?`
      : `${hello(me)} This is about ${lead.petName}'s visit${lead.visitLabel ? ` on ${lead.visitLabel}` : ""}.`;

  return (
    <Panel
      open
      onClose={onClose}
      title={`${lead.petName} · ${lead.parentName}`}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <Tag tone={LEAD_STATUS[lead.status]?.tone ?? "grey"}>
            {LEAD_STATUS[lead.status]?.label}
          </Tag>
          {callBy(lead, now) !== null && (
            <CallTimer by={callBy(lead, now)!} now={now} />
          )}
        </span>
      }
      footer={
        lead.petId && !added ? (
          <Link
            href={`/crm/guests?open=${lead.petId}`}
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-navy px-3 text-[13px] font-medium text-white"
          >
            <PawPrint className="size-3.5" /> Open in Lounge
          </Link>
        ) : (
          <>
            {/* Stays mounted after adding, so its "send the details form" screen isn't lost. */}
            <AddToLounge
              lead={lead}
              now={now}
              onAdded={() => setAdded(true)}
              onLeave={onClose}
            />
            {!lead.petId && <CollectPayment lead={lead} now={now} />}
          </>
        )
      }
    >
      <div className="flex gap-2">
        <a
          href={`tel:${lead.phone}`}
          onClick={() => void markCalled(lead._id)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[13px] font-medium hover:bg-(--a-hover)"
        >
          <Phone className="size-3.5" /> Call
        </a>
        <a
          href={waLink(lead.phone, message)}
          onClick={() => void markCalled(lead._id)}
          target="_blank"
          rel="noopener"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[13px] font-medium hover:bg-(--a-hover)"
        >
          <MessageCircle className="size-3.5" /> WhatsApp
        </a>
      </div>

      <h3 className="mt-6 mb-2 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
        Status
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(LEAD_STATUS).map(([k, v]) => (
          <button
            key={k}
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await updateLead(lead._id, { status: k });
                if (!r.ok) toast.error(r.error);
              })
            }
            aria-pressed={lead.status === k}
            className={cn(
              "rounded-full outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-sun/60",
              lead.status === k ? "opacity-100" : "opacity-40 hover:opacity-80",
            )}
          >
            <Tag tone={v.tone}>{v.label}</Tag>
          </button>
        ))}
      </div>

      <div className="mt-6 mb-2 flex items-center justify-between">
        <h3 className="text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
          Details
        </h3>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="-my-2 inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-(--a-ink-2) hover:bg-(--a-hover)"
          >
            <Pencil className="size-3.5" aria-hidden /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <EditLead lead={lead} onDone={() => setEditing(false)} />
      ) : (
        <Facts
          rows={[
            [
              "Pet",
              `${lead.petName} (${PET_TYPE[lead.petType] ?? lead.petType}${lead.petWeight ? `, ${lead.petWeight}` : ""})`,
            ],
            ["Parent", lead.parentName],
            ["Phone", lead.phone],
            ["Email", lead.email],
            [
              "Visit",
              lead.visitAt ||
              ["visit_booked", "visited", "stay_booked", "no_show"].includes(
                lead.status,
              ) ? (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#1f9d55]"
                  >
                    <Check className="size-3 text-white" strokeWidth={3.25} />
                  </span>
                  Yes
                  {lead.visitLabel || lead.visitAt
                    ? ` · ${lead.visitLabel ?? fmtDateTime(lead.visitAt)}`
                    : ""}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#d64545]"
                  >
                    <X className="size-3 text-white" strokeWidth={3.25} />
                  </span>
                  No
                </span>
              ),
            ],
            ["Came in", fmtDateTime(cameAt(lead))],
            // Leads the team added by hand have no landing page; their Source says how they came.
            ...(lead.page.startsWith("inbound: ")
              ? []
              : [["Landing page", lead.page] as [string, string]]),
            ["Source", sourceOf(lead)],
          ]}
        />
      )}

      <h3 className="mt-6 mb-2 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
        Notes
      </h3>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={5}
        placeholder="Called, asked about the pool…"
        className={`${inputCls} h-auto py-2`}
      />
      <div className="mt-2 flex justify-end">
        <GhostButton
          disabled={pending || notes === (lead.notes ?? "")}
          onClick={() =>
            start(async () => {
              const r = await updateLead(lead._id, { notes });
              if (r.ok) toast.success("Notes saved");
              else toast.error(r.error);
            })
          }
        >
          Save notes
        </GhostButton>
      </div>
    </Panel>
  );
}
