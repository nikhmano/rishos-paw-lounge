"use client";

import { hello, useMyName } from "@/components/crm/access";
import { useFullAccess } from "./access";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Ban,
  Bath,
  CircleDot,
  Footprints,
  LogIn,
  LogOut,
  MessageCircle,
  NotebookPen,
  PawPrint,
  Pencil,
  Phone,
  Pill,
  Plus,
  Stethoscope,
  Trophy,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { addCareLog, updateStay } from "@/app/crm/actions";
import { Facts, GhostButton, Panel, PrimaryButton, Tag, inputCls } from "./ui";
import {
  LOG_KIND,
  PET_TYPE,
  STAY_KIND,
  STAY_STATUS,
  ageFrom,
  fmtDate,
  fmtDateTime,
  fmtTime,
  stayLength,
  rupees,
  vaccineState,
  waLink,
  type CareLog,
  type Pet,
  type Stay,
} from "./model";

export const LOG_ICON: Record<string, LucideIcon> = {
  meal: UtensilsCrossed,
  walk: Footprints,
  swim: Bath,
  play: Trophy,
  potty: CircleDot,
  meds: Pill,
  vet: Stethoscope,
  note: NotebookPen,
};

export function VaccineTag({ until, now }: { until?: string; now: number }) {
  const s = vaccineState(until, now);
  if (s === "unknown") return <Tag tone="grey">Not recorded</Tag>;
  if (s === "lapsed") return <Tag tone="red">Lapsed {fmtDate(new Date(`${until}T12:00:00+05:30`).getTime())}</Tag>;
  if (s === "soon") return <Tag tone="orange">Due {fmtDate(new Date(`${until}T12:00:00+05:30`).getTime())}</Tag>;
  return <Tag tone="green">Valid</Tag>;
}

/** Check in, check out, cancel: the buttons a booking needs at its stage. */
export function StayActions({ stay, size = "sm" }: { stay: Stay; size?: "sm" | "md" }) {
  const [pending, start] = useTransition();
  const run = (status: Stay["status"], ok: string) =>
    start(async () => {
      const r = await updateStay(stay._id, { status });
      if (r.ok) toast.success(ok);
      else toast.error(r.error);
    });
  const cls = size === "sm" ? "h-7 px-2 text-[12px]" : "";
  if (stay.status === "booked")
    return (
      <span className="flex gap-1.5">
        <PrimaryButton className={cls} disabled={pending} onClick={() => run("checked_in", "Checked in")}>
          <LogIn className="size-3.5" /> Check in
        </PrimaryButton>
        <GhostButton className={cls} disabled={pending} onClick={() => run("cancelled", "Booking cancelled")}>
          <Ban className="size-3.5" /> Cancel
        </GhostButton>
      </span>
    );
  if (stay.status === "checked_in")
    return (
      <PrimaryButton className={cls} disabled={pending} onClick={() => run("checked_out", "Checked out")}>
        <LogOut className="size-3.5" /> Check out
      </PrimaryButton>
    );
  if (stay.status === "cancelled")
    return (
      <GhostButton className={cls} disabled={pending} onClick={() => run("booked", "Booking restored")}>
        Restore
      </GhostButton>
    );
  return null;
}

/** The money on a booking: add the amount, mark it paid, or undo. */
export function PaymentCell({ stay }: { stay: Stay }) {
  const full = useFullAccess();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(stay.amount ? String(stay.amount) : "");
  const run = (patch: { amount?: number; paid?: boolean }, ok: string) =>
    start(async () => {
      const r = await updateStay(stay._id, patch);
      if (r.ok) {
        toast.success(ok);
        setEditing(false);
      } else toast.error(r.error);
    });

  if (!full) return null;
  if (stay.status === "cancelled") return <span className="text-(--a-faint)">{stay.amount ? rupees(stay.amount) : ""}</span>;

  if (editing || stay.amount === undefined)
    return editing ? (
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          const n = Number(value.replace(/[^\d.]/g, ""));
          if (!value.trim() || Number.isNaN(n)) return void toast.error("Type the amount in rupees.");
          run({ amount: n }, "Amount saved");
        }}
      >
        <span className="text-(--a-muted-2)">₹</span>
        <input
          autoFocus
          inputMode="numeric"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          aria-label="Amount in rupees"
          className="h-7 w-24 rounded border border-(--a-line) bg-(--a-bg) px-2 text-[12.5px] outline-none focus:border-navy/60"
        />
        <PrimaryButton disabled={pending} className="h-7 px-2 text-[12px]">
          Save
        </PrimaryButton>
      </form>
    ) : (
      <button onClick={() => setEditing(true)} className="text-[12.5px] font-medium text-navy hover:underline">
        + Add amount
      </button>
    );

  return (
    <span className="flex items-center gap-2">
      <button onClick={() => setEditing(true)} title="Change amount" className="font-medium tabular-nums hover:underline">
        {rupees(stay.amount)}
      </button>
      {stay.paidAt ? (
        <span className="flex items-center gap-1.5">
          <Tag tone="green">Paid</Tag>
          <button disabled={pending} onClick={() => run({ paid: false }, "Payment undone")} className="text-[11.5px] text-(--a-faint) hover:text-(--a-ink)">
            Undo
          </button>
        </span>
      ) : (
        <GhostButton disabled={pending} className="h-7 px-2 text-[12px]" onClick={() => run({ paid: true }, "Marked paid")}>
          Mark paid
        </GhostButton>
      )}
    </span>
  );
}

/** Quick care-log buttons plus a note box. */
export function LogBar({ pet, stay, compact = false }: { pet: Pet; stay?: Stay; compact?: boolean }) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<string | null>(null);

  const save = (k: string, text?: string) =>
    start(async () => {
      const r = await addCareLog({ petId: pet._id, stayId: stay?._id, kind: k as "meal", note: text });
      if (!r.ok) return void toast.error(r.error);
      toast.success(`${LOG_KIND[k]} logged for ${pet.name}`);
      setNote("");
      setKind(null);
    });

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(LOG_KIND).map(([k, label]) => {
          const Icon = LOG_ICON[k];
          return (
            <button
              key={k}
              type="button"
              disabled={pending}
              onClick={() => (k === "note" || k === "meds" || k === "vet" ? setKind(kind === k ? null : k) : save(k))}
              title={label}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors disabled:opacity-50 ${
                kind === k ? "border-navy/40 bg-(--a-select) text-navy" : "border-(--a-line) bg-(--a-bg) text-(--a-ink-2) hover:bg-(--a-hover)"
              }`}
            >
              <Icon className="size-3.5" aria-hidden />
              {!compact && label}
              {compact && <span className="sr-only">{label}</span>}
            </button>
          );
        })}
      </div>
      {kind && (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save(kind, note);
          }}
        >
          <input
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={kind === "meds" ? "Which medicine, how much" : kind === "vet" ? "What the vet checked" : "What happened"}
            className={inputCls}
          />
          <PrimaryButton disabled={pending} className="h-9 shrink-0">
            Log
          </PrimaryButton>
        </form>
      )}
    </div>
  );
}

export function LogList({ logs, empty = "Nothing logged yet." }: { logs: CareLog[]; empty?: string }) {
  if (!logs.length) return <p className="text-[13px] text-(--a-faint)">{empty}</p>;
  return (
    <ol className="space-y-0.5">
      {logs.map((l) => {
        const Icon = LOG_ICON[l.kind] ?? NotebookPen;
        return (
          <li key={l._id} className="flex items-start gap-2.5 rounded-md px-1.5 py-1.5 text-[13px] hover:bg-(--a-panel)">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-(--a-hover) text-(--a-muted)">
              <Icon className="size-3" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{LOG_KIND[l.kind] ?? l.kind}</span>
              {l.note && <span className="text-(--a-muted)"> · {l.note}</span>}
            </span>
            <span className="shrink-0 text-[12px] text-(--a-faint) tabular-nums">{fmtDateTime(l.at)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Everything about one guest: profile, bookings, today's care. */
export function GuestPanel({
  pet,
  stays,
  logs,
  now,
  onClose,
  onEdit,
  onBook,
}: {
  pet: Pet | null;
  stays: Stay[];
  logs: CareLog[];
  now: number;
  onClose: () => void;
  onEdit: () => void;
  onBook: () => void;
}) {
  const me = useMyName();
  if (!pet) return null;
  const mine = stays.filter((s) => s.petId === pet._id).sort((a, b) => b.checkIn - a.checkIn);
  const live = mine.find((s) => s.status === "checked_in");
  const myLogs = logs.filter((l) => l.petId === pet._id).sort((a, b) => b.at - a.at);
  const first = pet.parentName.split(" ")[0];

  return (
    <Panel
      open
      onClose={onClose}
      title={
        <span className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-sun text-[#14204f]">
            <PawPrint className="size-4" aria-hidden />
          </span>
          {pet.name}
        </span>
      }
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          {[PET_TYPE[pet.type], pet.breed, ageFrom(pet.birthDate, now)].filter(Boolean).join(" · ")}
          {live && <Tag tone="green">In the Lounge{live.suite ? ` · ${live.suite}` : ""}</Tag>}
        </span>
      }
      footer={
        <>
          <GhostButton onClick={onEdit}>
            <Pencil className="size-3.5" /> Edit
          </GhostButton>
          <PrimaryButton onClick={onBook}>
            <Plus className="size-3.5" /> New booking
          </PrimaryButton>
        </>
      }
    >
      <div className="flex gap-2">
        <a href={`tel:${pet.phone}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[13px] font-medium hover:bg-(--a-hover)">
          <Phone className="size-3.5" /> Call {first}
        </a>
        <a
          href={waLink(pet.phone, `${hello(me)} An update on ${pet.name}.`)}
          target="_blank"
          rel="noopener"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[13px] font-medium hover:bg-(--a-hover)"
        >
          <MessageCircle className="size-3.5" /> WhatsApp
        </a>
      </div>

      {live && (
        <>
          <H>Log care now</H>
          <LogBar pet={pet} stay={live} />
        </>
      )}

      <H>Profile</H>
      <Facts
        rows={[
          ["Parent", pet.parentName],
          ["Phone", pet.phone],
          ["Email", pet.email],
          ["Sex", pet.sex === "male" ? "Male" : pet.sex === "female" ? "Female" : ""],
          ["Birth date", pet.birthDate ? `${fmtDate(new Date(`${pet.birthDate}T12:00:00+05:30`).getTime())} (${ageFrom(pet.birthDate, now)})` : ""],
          ["Weight", pet.weight],
          ["Vaccines", <VaccineTag key="v" until={pet.vaccinatedUntil} now={now} />],
          ["Food", pet.diet],
          ["Medical", pet.medical],
          ["Behaviour", pet.behaviour],
          ["Notes", pet.notes],
        ]}
      />

      <H>Bookings ({mine.length})</H>
      {mine.length === 0 ? (
        <p className="text-[13px] text-(--a-faint)">No bookings yet.</p>
      ) : (
        <ul className="divide-y divide-(--a-line-soft) rounded-lg border border-(--a-line)">
          {mine.map((s) => (
            <li key={s._id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5 text-[13px]">
              <span className="min-w-0 flex-1">
                <span className="font-medium">{STAY_KIND[s.kind]}</span>
                <span className="text-(--a-muted)">
                  {" "}
                  · {fmtDateTime(s.checkIn)} → {s.kind === "daycare" ? fmtTime(s.checkOut) : fmtDateTime(s.checkOut)} ·{" "}
                  {stayLength(s)}
                  {s.suite ? ` · ${s.suite}` : ""}
                </span>
              </span>
              <Tag tone={STAY_STATUS[s.status].tone}>{STAY_STATUS[s.status].label}</Tag>
              <StayActions stay={s} />
              <span className="basis-full text-[12.5px]">
                <PaymentCell stay={s} />
              </span>
            </li>
          ))}
        </ul>
      )}

      <H>Care log, last 14 days</H>
      <LogList logs={myLogs} />
    </Panel>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-6 mb-2 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">{children}</h3>;
}
