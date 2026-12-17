"use client";

import { useFullAccess } from "./access";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createStay, savePet } from "@/app/crm/actions";
import { Field, GhostButton, Panel, PrimaryButton, inputCls } from "./ui";
import { fromLocalInput, istDayStart, toLocalInput, type CareLog, type Pet, type Stay } from "./model";
import { GuestPanel } from "./guest-panel";

const PET_KEYS = [
  "name",
  "type",
  "breed",
  "sex",
  "birthDate",
  "weight",
  "parentName",
  "phone",
  "email",
  "vaccinatedUntil",
  "diet",
  "medical",
  "behaviour",
  "notes",
] as const;

/** New guest, or edit one. */
export function PetForm({
  pet,
  open,
  onClose,
  onSaved,
}: {
  pet?: Pet | null;
  open: boolean;
  onClose: () => void;
  onSaved?: (id?: string) => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  if (!open) return null;
  const v = (k: (typeof PET_KEYS)[number]) => (pet?.[k] as string | undefined) ?? "";

  return (
    <Panel
      open
      onClose={onClose}
      title={pet ? `Edit ${pet.name}` : "New guest"}
      subtitle="Only the name, the parent and a phone number are needed."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const form = Object.fromEntries(PET_KEYS.map((k) => [k, String(fd.get(k) ?? "")]));
          setError("");
          start(async () => {
            const r = await savePet(pet?._id ?? null, form);
            if (!r.ok) return setError(r.error);
            toast.success(pet ? "Saved" : `${form.name} added`);
            onSaved?.(r.id);
            onClose();
          });
        }}
        className="grid grid-cols-2 gap-x-3 gap-y-3.5"
      >
        <Section>Pet</Section>
        <Field label="Name *">
          <input name="name" required defaultValue={v("name")} className={inputCls} autoFocus />
        </Field>
        <Field label="Type">
          <select name="type" defaultValue={v("type") || "dog"} className={inputCls}>
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Breed">
          <input name="breed" defaultValue={v("breed")} className={inputCls} />
        </Field>
        <Field label="Sex">
          <select name="sex" defaultValue={v("sex")} className={inputCls}>
            <option value="">Not set</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </Field>
        <Field label="Birth date">
          <input type="date" name="birthDate" defaultValue={v("birthDate")} className={inputCls} />
        </Field>
        <Field label="Weight">
          <input name="weight" placeholder="e.g. 12 kg" defaultValue={v("weight")} className={inputCls} />
        </Field>

        <Section>Parent</Section>
        <Field label="Parent's name *">
          <input name="parentName" required defaultValue={v("parentName")} className={inputCls} />
        </Field>
        <Field label="Phone *">
          <input name="phone" type="tel" required defaultValue={v("phone")} className={inputCls} />
        </Field>
        <Field label="Email" className="col-span-2">
          <input name="email" type="email" defaultValue={v("email")} className={inputCls} />
        </Field>

        <Section>Health and care</Section>
        <Field label="Core vaccines valid until" className="col-span-2">
          <input type="date" name="vaccinatedUntil" defaultValue={v("vaccinatedUntil")} className={inputCls} />
        </Field>
        <Field label="Food and feeding" className="col-span-2">
          <textarea name="diet" rows={2} defaultValue={v("diet")} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="Medical, allergies, medicines" className="col-span-2">
          <textarea name="medical" rows={2} defaultValue={v("medical")} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="Behaviour (with dogs, people, handling)" className="col-span-2">
          <textarea name="behaviour" rows={2} defaultValue={v("behaviour")} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="Notes" className="col-span-2">
          <textarea name="notes" rows={2} defaultValue={v("notes")} className={`${inputCls} h-auto py-2`} />
        </Field>

        {error && <p className="col-span-2 text-[13px] text-(--a-danger)">{error}</p>}
        <div className="col-span-2 mt-2 flex justify-end gap-2">
          <GhostButton type="button" onClick={onClose}>
            Cancel
          </GhostButton>
          <PrimaryButton disabled={pending}>{pending ? "Saving…" : pet ? "Save" : "Add guest"}</PrimaryButton>
        </div>
      </form>
    </Panel>
  );
}

/** New booking: a boarding stay or a day-care day. */
export function StayForm({
  pets,
  stays,
  petId,
  open,
  now,
  onClose,
}: {
  pets: Pet[];
  stays: Stay[];
  petId?: string;
  open: boolean;
  now: number;
  onClose: () => void;
}) {
  const full = useFullAccess();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [kind, setKind] = useState<"boarding" | "daycare">("boarding");

  if (!open) return null;
  const today = istDayStart(now);
  const suites = [...new Set(stays.map((s) => s.suite?.trim()).filter(Boolean))] as string[];
  const defIn = toLocalInput(today + 10 * 3_600_000);
  const defOut = toLocalInput(today + (kind === "daycare" ? 18 : 24 + 10) * 3_600_000);

  return (
    <Panel open onClose={onClose} title="New booking">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const input = {
            petId: String(fd.get("petId") ?? ""),
            kind,
            suite: String(fd.get("suite") ?? ""),
            checkIn: fromLocalInput(String(fd.get("checkIn") ?? "")),
            checkOut: fromLocalInput(String(fd.get("checkOut") ?? "")),
            amount: String(fd.get("amount") ?? "").trim() ? Number(String(fd.get("amount")).replace(/[^\d.]/g, "")) : undefined,
            notes: String(fd.get("notes") ?? ""),
          };
          setError("");
          if (Number.isNaN(input.checkIn) || Number.isNaN(input.checkOut)) return setError("Pick both times.");
          start(async () => {
            const r = await createStay(input);
            if (!r.ok) return setError(r.error);
            toast.success("Booking saved");
            onClose();
          });
        }}
        className="grid grid-cols-2 gap-x-3 gap-y-3.5"
      >
        <Field label="Guest *" className="col-span-2">
          <select name="petId" required defaultValue={petId ?? ""} className={inputCls}>
            <option value="" disabled>
              Pick a guest
            </option>
            {[...pets]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} · {p.parentName}
                </option>
              ))}
          </select>
        </Field>
        <div className="col-span-2">
          <span className="mb-1 block text-[12px] font-medium text-(--a-muted)">Kind</span>
          <div className="inline-flex rounded-md border border-(--a-line) p-0.5">
            {(["boarding", "daycare"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`h-8 rounded px-3 text-[13px] font-medium ${kind === k ? "bg-navy text-white" : "text-(--a-muted)"}`}
              >
                {k === "boarding" ? "Boarding" : "Day care"}
              </button>
            ))}
          </div>
        </div>
        <Field label="Check-in *">
          <input key={`in-${kind}`} type="datetime-local" name="checkIn" required defaultValue={defIn} className={inputCls} />
        </Field>
        <Field label="Check-out *">
          <input key={`out-${kind}`} type="datetime-local" name="checkOut" required defaultValue={defOut} className={inputCls} />
        </Field>
        {full && (
          <Field label="Amount (₹)">
            <input name="amount" inputMode="numeric" placeholder="Leave empty if not agreed yet" className={inputCls} />
          </Field>
        )}
        <Field label="Suite" className={full ? undefined : "col-span-2"}>
          <input name="suite" list="suites" placeholder="e.g. Suite 4, Cat lounge" className={inputCls} />
          <datalist id="suites">
            {suites.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>
        <Field label="Notes" className="col-span-2">
          <textarea name="notes" rows={3} className={`${inputCls} h-auto py-2`} />
        </Field>
        {error && <p className="col-span-2 text-[13px] text-(--a-danger)">{error}</p>}
        <div className="col-span-2 mt-2 flex justify-end gap-2">
          <GhostButton type="button" onClick={onClose}>
            Cancel
          </GhostButton>
          <PrimaryButton disabled={pending || pets.length === 0}>{pending ? "Saving…" : "Save booking"}</PrimaryButton>
        </div>
        {pets.length === 0 && <p className="col-span-2 text-[12.5px] text-(--a-muted-2)">Add a guest first.</p>}
      </form>
    </Panel>
  );
}

function Section({ children }: { children: string }) {
  return (
    <p className="col-span-2 mt-2 border-b border-(--a-line-soft) pb-1.5 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase first:mt-0">
      {children}
    </p>
  );
}

/* ---------------------------------------------------------------- panels shared by the Lounge screens */

export function useLoungePanels({
  pets,
  stays,
  logs,
  now,
  initialOpen,
}: {
  pets: Pet[];
  stays: Stay[];
  logs: CareLog[];
  now: number;
  initialOpen?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  const [editing, setEditing] = useState<"new" | string | null>(null);
  const [booking, setBooking] = useState<{ petId?: string } | null>(null);

  const open = pets.find((p) => p._id === openId) ?? null;
  const editPet = editing && editing !== "new" ? (pets.find((p) => p._id === editing) ?? null) : null;

  const panels = (
    <>
      <GuestPanel
        pet={editing || booking ? null : open}
        stays={stays}
        logs={logs}
        now={now}
        onClose={() => setOpenId(null)}
        onEdit={() => open && setEditing(open._id)}
        onBook={() => open && setBooking({ petId: open._id })}
      />
      <PetForm
        open={!!editing}
        pet={editPet}
        onClose={() => setEditing(null)}
        onSaved={(id) => editing === "new" && id && setOpenId(id)}
      />
      <StayForm
        open={!!booking}
        pets={pets}
        stays={stays}
        petId={booking?.petId}
        now={now}
        onClose={() => setBooking(null)}
      />
    </>
  );

  return {
    openGuest: (id: string) => setOpenId(id),
    newGuest: () => setEditing("new"),
    newBooking: (petId?: string) => setBooking({ petId }),
    panels,
  };
}
