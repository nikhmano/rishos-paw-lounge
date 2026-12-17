"use client";

import { hello, useMyName } from "@/components/crm/access";
import { useFullAccess } from "./access";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  BadgeCheck,
  Ban,
  Bath,
  Heart,
  Syringe,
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
import { GhostButton, Panel, PrimaryButton, Tag, inputCls } from "./ui";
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
  if (s === "lapsed")
    return (
      <Tag tone="red">
        Lapsed {fmtDate(new Date(`${until}T12:00:00+05:30`).getTime())}
      </Tag>
    );
  if (s === "soon")
    return (
      <Tag tone="orange">
        Due {fmtDate(new Date(`${until}T12:00:00+05:30`).getTime())}
      </Tag>
    );
  return <Tag tone="green">Valid</Tag>;
}

/** Check in, check out, cancel: the buttons a booking needs at its stage. */
export function StayActions({
  stay,
  size = "sm",
}: {
  stay: Stay;
  size?: "sm" | "md";
}) {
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
        <PrimaryButton
          className={cls}
          disabled={pending}
          onClick={() => run("checked_in", "Checked in")}
        >
          <LogIn className="size-3.5" /> Check in
        </PrimaryButton>
        <GhostButton
          className={cls}
          disabled={pending}
          onClick={() => run("cancelled", "Booking cancelled")}
        >
          <Ban className="size-3.5" /> Cancel
        </GhostButton>
      </span>
    );
  if (stay.status === "checked_in")
    return (
      <PrimaryButton
        className={cls}
        disabled={pending}
        onClick={() => run("checked_out", "Checked out")}
      >
        <LogOut className="size-3.5" /> Check out
      </PrimaryButton>
    );
  if (stay.status === "cancelled")
    return (
      <GhostButton
        className={cls}
        disabled={pending}
        onClick={() => run("booked", "Booking restored")}
      >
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
  if (stay.status === "cancelled")
    return (
      <span className="text-(--a-faint)">
        {stay.amount ? rupees(stay.amount) : ""}
      </span>
    );

  if (editing || stay.amount === undefined)
    return editing ? (
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          const n = Number(value.replace(/[^\d.]/g, ""));
          if (!value.trim() || Number.isNaN(n))
            return void toast.error("Type the amount in rupees.");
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
      <button
        onClick={() => setEditing(true)}
        className="text-[12.5px] font-medium text-navy hover:underline"
      >
        + Add amount
      </button>
    );

  return (
    <span className="flex items-center gap-2">
      <button
        onClick={() => setEditing(true)}
        title="Change amount"
        className="font-medium tabular-nums hover:underline"
      >
        {rupees(stay.amount)}
      </button>
      {stay.paidAt ? (
        <span className="flex items-center gap-1.5">
          <Tag tone="green">Paid</Tag>
          <button
            disabled={pending}
            onClick={() => run({ paid: false }, "Payment undone")}
            className="text-[11.5px] text-(--a-faint) hover:text-(--a-ink)"
          >
            Undo
          </button>
        </span>
      ) : (
        <GhostButton
          disabled={pending}
          className="h-7 px-2 text-[12px]"
          onClick={() => run({ paid: true }, "Marked paid")}
        >
          Mark paid
        </GhostButton>
      )}
    </span>
  );
}

/** Quick care-log buttons plus a note box. */
export function LogBar({
  pet,
  stay,
  compact = false,
}: {
  pet: Pet;
  stay?: Stay;
  compact?: boolean;
}) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<string | null>(null);

  const save = (k: string, text?: string) =>
    start(async () => {
      const r = await addCareLog({
        petId: pet._id,
        stayId: stay?._id,
        kind: k as "meal",
        note: text,
      });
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
              onClick={() =>
                k === "note" || k === "meds" || k === "vet"
                  ? setKind(kind === k ? null : k)
                  : save(k)
              }
              title={label}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors disabled:opacity-50 ${
                kind === k
                  ? "border-navy/40 bg-(--a-select) text-navy"
                  : "border-(--a-line) bg-(--a-bg) text-(--a-ink-2) hover:bg-(--a-hover)"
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
            placeholder={
              kind === "meds"
                ? "Which medicine, how much"
                : kind === "vet"
                  ? "What the vet checked"
                  : "What happened"
            }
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

export function LogList({
  logs,
  empty = "Nothing logged yet.",
}: {
  logs: CareLog[];
  empty?: string;
}) {
  if (!logs.length)
    return <p className="text-[13px] text-(--a-faint)">{empty}</p>;
  return (
    <ol className="space-y-0.5">
      {logs.map((l) => {
        const Icon = LOG_ICON[l.kind] ?? NotebookPen;
        return (
          <li
            key={l._id}
            className="flex items-start gap-2.5 rounded-md px-1.5 py-1.5 text-[13px] hover:bg-(--a-panel)"
          >
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-(--a-hover) text-(--a-muted)">
              <Icon className="size-3" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{LOG_KIND[l.kind] ?? l.kind}</span>
              {l.note && <span className="text-(--a-muted)"> · {l.note}</span>}
            </span>
            <span className="shrink-0 text-[12px] text-(--a-faint) tabular-nums">
              {fmtDateTime(l.at)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The pet's photo, or its initial on a sun tile while there's none yet. */
export function PetAvatar({
  pet,
  className,
  text = "text-[15px]",
}: {
  pet: Pick<Pet, "name" | "photoUrl">;
  className?: string;
  text?: string;
}) {
  return pet.photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- stored photo, served by the database
    <img
      src={pet.photoUrl}
      alt=""
      className={cn("shrink-0 object-cover", className)}
    />
  ) : (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-sun/15 font-bold text-sun uppercase",
        text,
        className,
      )}
    >
      {pet.name.slice(0, 1)}
    </span>
  );
}

/** While a profile is open, fetch it again every few seconds, so what the parent sends shows at once. */
function useLive(on: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(
      () => document.visibilityState === "visible" && router.refresh(),
      8000,
    );
    return () => window.clearInterval(id);
  }, [on, router]);
}

/** Everything about one guest: who they are, how to look after them, bookings, care. */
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
  useLive(Boolean(pet));
  if (!pet) return null;
  const mine = stays
    .filter((s) => s.petId === pet._id)
    .sort((a, b) => b.checkIn - a.checkIn);
  const live = mine.find((s) => s.status === "checked_in");
  const next = mine
    .filter((s) => s.status === "booked" && s.checkOut > now)
    .sort((a, b) => a.checkIn - b.checkIn)[0];
  const myLogs = logs
    .filter((l) => l.petId === pet._id)
    .sort((a, b) => b.at - a.at);
  const first = pet.parentName.split(" ")[0];
  const nights = mine
    .filter((s) => s.kind === "boarding" && s.status !== "cancelled")
    .reduce(
      (n, s) =>
        n + Math.max(0, Math.round((s.checkOut - s.checkIn) / 86_400_000)),
      0,
    );
  const vax = vaccineState(pet.vaccinatedUntil, now);
  const traits = [
    PET_TYPE[pet.type],
    pet.breed,
    pet.sex === "male" ? "Boy" : pet.sex === "female" ? "Girl" : "",
    ageFrom(pet.birthDate, now),
    pet.weight,
  ].filter(Boolean);
  const care: [string, LucideIcon, string | undefined, string][] = [
    ["Food", UtensilsCrossed, pet.diet, "What, how much, when"],
    ["Medical", Stethoscope, pet.medical, "Conditions, allergies, medicines"],
    ["Behaviour", Heart, pet.behaviour, "With dogs, people, fears"],
    ["Notes", NotebookPen, pet.notes, "Anything else"],
  ];

  return (
    <Panel
      open
      onClose={onClose}
      title="Guest profile"
      subtitle={`${first}'s ${PET_TYPE[pet.type].toLowerCase()}`}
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
      {/* Who they are */}
      <div className="-mx-6 -mt-5 mb-1 overflow-hidden border-b border-(--a-line)">
        <div className="relative">
          {pet.photoUrl ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-(--a-panel) motion-safe:animate-[fade-in_400ms_ease-out_both]">
              {/* eslint-disable-next-line @next/next/no-img-element -- stored photo, served by the database */}
              <img
                src={pet.photoUrl}
                alt={pet.name}
                className="size-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/55 to-transparent" />
            </div>
          ) : (
            <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[radial-gradient(120%_120%_at_20%_0%,rgb(246_193_29/0.22),transparent_60%)]">
              <PawPrint
                className="absolute -right-6 -bottom-8 size-44 rotate-[-18deg] text-sun/10"
                aria-hidden
              />
              <span className="flex size-20 items-center justify-center rounded-3xl bg-sun text-[36px] font-bold text-[#14204f]">
                {pet.name.slice(0, 1).toUpperCase()}
              </span>
            </div>
          )}
          <div
            className={cn(
              "px-6 pb-5",
              pet.photoUrl ? "absolute inset-x-0 bottom-0" : "pt-1",
            )}
          >
            <p className="text-[30px] leading-none font-semibold tracking-[-0.02em] text-white">
              {pet.name}
            </p>
            <p className="mt-2 flex flex-wrap gap-1.5">
              {traits.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/12 px-2.5 py-1 text-[12.5px] font-medium text-white/90 backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-(--a-line) border-t border-(--a-line)">
          <Stat label="Right now">
            {live ? (
              <span className="text-[#5fd08a]">
                In{live.suite ? ` · ${live.suite}` : " the Lounge"}
              </span>
            ) : next ? (
              <span className="text-sun">{fmtDate(next.checkIn)}</span>
            ) : (
              <span className="text-(--a-muted)">At home</span>
            )}
          </Stat>
          <Stat label="Nights booked">{nights}</Stat>
          <Stat label="Vaccines">
            <span
              className={
                vax === "ok"
                  ? "text-[#5fd08a]"
                  : vax === "lapsed"
                    ? "text-[#f08a8a]"
                    : vax === "soon"
                      ? "text-[#f5a25d]"
                      : "text-(--a-muted)"
              }
            >
              {vax === "ok"
                ? "Valid"
                : vax === "lapsed"
                  ? "Lapsed"
                  : vax === "soon"
                    ? "Due soon"
                    : "Not recorded"}
            </span>
          </Stat>
        </div>
      </div>

      {/* The parent's details form */}
      {!pet.formDoneAt && pet.formToken && (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-sun/30 bg-sun/8 px-3.5 py-3 text-[13px]">
          <span className="relative flex size-2.5 shrink-0">
            <span className="absolute inline-flex size-full rounded-full bg-sun opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2.5 rounded-full bg-sun" />
          </span>
          <span className="min-w-0 flex-1">
            Waiting for {first} to fill in the details form
            {pet.formSentAt ? ` (sent ${fmtDateTime(pet.formSentAt)})` : ""}.
          </span>
        </div>
      )}
      {pet.formDoneAt && (
        <p className="mt-5 flex items-center gap-2 text-[12.5px] text-(--a-muted-2)">
          <BadgeCheck className="size-4 text-[#5fd08a]" aria-hidden /> {first}{" "}
          filled in the details on {fmtDateTime(pet.formDoneAt)}
        </p>
      )}

      {/* Parent */}
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-(--a-line) bg-(--a-panel) p-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--a-hover) text-[14px] font-semibold uppercase">
          {pet.parentName.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14.5px] font-semibold">
            {pet.parentName}
          </span>
          <span className="block truncate text-[12.5px] text-(--a-muted-2) tabular-nums">
            {[pet.phone, pet.email].filter(Boolean).join(" · ")}
          </span>
        </span>
        <a
          href={`tel:${pet.phone}`}
          aria-label={`Call ${first}`}
          className="flex size-10 items-center justify-center rounded-full border border-(--a-line) hover:bg-(--a-hover)"
        >
          <Phone className="size-4" />
        </a>
        <a
          href={waLink(pet.phone, `${hello(me)} An update on ${pet.name}.`)}
          target="_blank"
          rel="noopener"
          aria-label={`WhatsApp ${first}`}
          className="flex size-10 items-center justify-center rounded-full bg-[#25d366] text-[#06301a]"
        >
          <MessageCircle className="size-4" />
        </a>
      </div>

      {live && (
        <>
          <H>Log care now</H>
          <LogBar pet={pet} stay={live} />
        </>
      )}

      <H>Looking after {pet.name}</H>
      <div className="grid gap-2 sm:grid-cols-2">
        {care.map(([label, Icon, value, hint]) => (
          <div
            key={label}
            className="rounded-xl border border-(--a-line) bg-(--a-panel) p-3.5"
          >
            <p className="flex items-center gap-2 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
              <Icon className="size-3.5 text-sun" aria-hidden /> {label}
            </p>
            <p
              className={cn(
                "mt-1.5 text-[14px] leading-snug whitespace-pre-line",
                !value && "text-(--a-faint)",
              )}
            >
              {value || hint}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-xl border border-(--a-line) bg-(--a-panel) px-3.5 py-3 text-[13.5px]">
        <span className="flex items-center gap-2 text-(--a-muted)">
          <Syringe className="size-4 text-sun" aria-hidden /> Core vaccines
        </span>
        <VaccineTag until={pet.vaccinatedUntil} now={now} />
      </div>

      <H>Bookings ({mine.length})</H>
      {mine.length === 0 ? (
        <p className="text-[13px] text-(--a-faint)">No bookings yet.</p>
      ) : (
        <ul className="divide-y divide-(--a-line-soft) rounded-xl border border-(--a-line)">
          {mine.map((s) => (
            <li key={s._id} className="px-3.5 py-3 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold">
                  {STAY_KIND[s.kind]}{" "}
                  <span className="font-normal text-(--a-muted)">
                    · {stayLength(s)}
                    {s.suite ? ` · ${s.suite}` : ""}
                  </span>
                </span>
                <Tag tone={STAY_STATUS[s.status].tone}>
                  {STAY_STATUS[s.status].label}
                </Tag>
              </div>
              <p className="mt-1 text-(--a-muted) tabular-nums">
                {fmtDateTime(s.checkIn)} →{" "}
                {s.kind === "daycare"
                  ? fmtTime(s.checkOut)
                  : fmtDateTime(s.checkOut)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12.5px]">
                  <PaymentCell stay={s} />
                </span>
                <StayActions stay={s} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <H>Care log, last 14 days</H>
      <LogList logs={myLogs} />
    </Panel>
  );
}

function Stat({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3">
      <p className="text-[11.5px] text-(--a-muted-2)">{label}</p>
      <p className="mt-0.5 truncate text-[14.5px] font-semibold tabular-nums">
        {children}
      </p>
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-6 mb-2 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
      {children}
    </h3>
  );
}
