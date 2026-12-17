"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Field,
  GhostButton,
  PrimaryButton,
  inputCls,
} from "@/components/crm/ui";
import {
  EDIT_SOURCES,
  cameAt,
  fmtDateTime,
  fromLocalInput,
  sourceOf,
  toLocalInput,
  type Lead,
} from "@/components/crm/model";
import { editLead } from "../actions";

/** Edit everything on a lead in place of its Details: names, phone, pet, how it came, when, the visit. */
export function EditLead({ lead, onDone }: { lead: Lead; onDone: () => void }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const current = sourceOf(lead);
  // A source from the ad tags (e.g. "facebook / paid") stays pickable as it is.
  const sources = EDIT_SOURCES.includes(current)
    ? EDIT_SOURCES
    : [current, ...EDIT_SOURCES];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        const get = (k: string) => String(f.get(k) ?? "").trim();
        const came = fromLocalInput(get("cameAt"));
        if (!Number.isFinite(came)) return setError("Check when they came in.");
        const visit = get("visitAt");
        const visitAt = visit ? fromLocalInput(visit) : null;
        if (visitAt !== null && !Number.isFinite(visitAt))
          return setError("Check the visit date and time.");
        start(async () => {
          const r = await editLead(lead._id, {
            parentName: get("parentName"),
            phone: get("phone"),
            email: get("email"),
            petName: get("petName"),
            petType: get("petType") as "dog" | "cat" | "other",
            source: get("source"),
            cameAt: came,
            visitAt,
            // Keep "Walked in" and the like when the visit time wasn't touched.
            visitLabel:
              visitAt === null
                ? undefined
                : visitAt === lead.visitAt
                  ? lead.visitLabel
                  : fmtDateTime(visitAt),
          });
          if (!r.ok) return setError(r.error);
          toast.success("Lead saved");
          onDone();
        });
      }}
      className="grid grid-cols-2 gap-3 rounded-lg border border-(--a-line) p-3.5"
    >
      <Field label="Parent's name" className="col-span-2">
        <input
          name="parentName"
          required
          maxLength={80}
          defaultValue={lead.parentName}
          className={inputCls}
        />
      </Field>
      <Field label="Phone">
        <input
          name="phone"
          type="tel"
          required
          maxLength={20}
          defaultValue={lead.phone}
          className={inputCls}
        />
      </Field>
      <Field label="Source">
        <select name="source" defaultValue={current} className={inputCls}>
          {sources.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label="Pet's name">
        <input
          name="petName"
          required
          maxLength={60}
          defaultValue={lead.petName}
          className={inputCls}
        />
      </Field>
      <Field label="Pet">
        <select name="petType" defaultValue={lead.petType} className={inputCls}>
          <option value="dog">Dog</option>
          <option value="cat">Cat</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="Email" className="col-span-2">
        <input
          name="email"
          type="email"
          maxLength={120}
          defaultValue={lead.email}
          className={inputCls}
        />
      </Field>
      <Field label="Came in" className="col-span-2">
        <input
          name="cameAt"
          type="datetime-local"
          required
          defaultValue={toLocalInput(cameAt(lead))}
          className={inputCls}
        />
      </Field>
      <Field label="Visit (leave empty if none)" className="col-span-2">
        <input
          name="visitAt"
          type="datetime-local"
          defaultValue={lead.visitAt ? toLocalInput(lead.visitAt) : ""}
          className={inputCls}
        />
      </Field>
      {error && (
        <p className="col-span-2 text-[13px] text-[#f08a8a]">{error}</p>
      )}
      <div className="col-span-2 flex justify-end gap-2 pt-1">
        <GhostButton type="button" onClick={onDone}>
          Cancel
        </GhostButton>
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </PrimaryButton>
      </div>
    </form>
  );
}
