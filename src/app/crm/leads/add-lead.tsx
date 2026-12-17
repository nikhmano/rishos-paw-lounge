"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Field,
  GhostButton,
  Panel,
  PrimaryButton,
  inputCls,
} from "@/components/crm/ui";
import {
  LEAD_SOURCES,
  fmtDateTime,
  fromLocalInput,
} from "@/components/crm/model";
import { addLead } from "../actions";

/** "Add lead": for parents who call, walk in or message instead of using the website. */
export function AddLead({
  trigger,
}: { trigger?: (open: () => void) => ReactNode } = {}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  // From the bottom bar the form must not open inside the bar (its blur would hold it there),
  // so it goes to the app's root, where the theme lives.
  const portal = (node: ReactNode) => {
    if (!trigger || typeof document === "undefined") return node;
    const root = document.querySelector(".admin");
    return root ? createPortal(node, root) : node;
  };

  return (
    <>
      {trigger ? (
        trigger(() => setOpen(true))
      ) : (
        <PrimaryButton onClick={() => setOpen(true)} className="h-9">
          <Plus className="size-4" aria-hidden />
          Add lead
        </PrimaryButton>
      )}

      {portal(
        <Panel
          open={open}
          onClose={() => setOpen(false)}
          title="New lead"
          subtitle="A parent who called, walked in or messaged."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const get = (k: string) => String(fd.get(k) ?? "").trim();
              const visit = get("visit");
              const visitAt = visit ? fromLocalInput(visit) : undefined;
              if (visit && !Number.isFinite(visitAt))
                return setError("Check the visit date and time.");
              setError("");
              start(async () => {
                const r = await addLead({
                  parentName: get("parentName"),
                  phone: get("phone"),
                  email: get("email"),
                  petName: get("petName"),
                  petType: get("petType") as "dog" | "cat" | "other",
                  source: get("source") as (typeof LEAD_SOURCES)[number],
                  visitAt,
                  visitLabel: visitAt ? fmtDateTime(visitAt) : undefined,
                  notes: get("notes"),
                });
                if (!r.ok) return setError(r.error);
                if ("duplicate" in r && r.duplicate)
                  toast.message(
                    get("source") === "Walk-in"
                      ? "This number is already a lead. Marked as visited and opened."
                      : "This number is already a lead. Opening it.",
                  );
                else toast.success(`${get("parentName")} added`);
                setOpen(false);
                router.push(`/crm/leads?open=${r.id}`);
              });
            }}
            className="grid grid-cols-2 gap-x-3 gap-y-3.5"
          >
            <Field label="Parent's name *" className="col-span-2">
              <input
                name="parentName"
                required
                maxLength={80}
                autoComplete="off"
                className={inputCls}
              />
            </Field>
            <Field label="Phone *">
              <input
                name="phone"
                required
                type="tel"
                inputMode="tel"
                maxLength={20}
                className={inputCls}
              />
            </Field>
            <Field label="Came in by">
              <select
                name="source"
                defaultValue="Phone call"
                className={inputCls}
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Pet's name *">
              <input
                name="petName"
                required
                maxLength={60}
                autoComplete="off"
                className={inputCls}
              />
            </Field>
            <Field label="Pet">
              <select name="petType" defaultValue="dog" className={inputCls}>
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
                className={inputCls}
              />
            </Field>
            <Field
              label="Visit booked for (walk-ins count as visited now; else leave empty if not yet)"
              className="col-span-2"
            >
              <input name="visit" type="datetime-local" className={inputCls} />
            </Field>
            <Field label="Notes" className="col-span-2">
              <textarea
                name="notes"
                rows={3}
                maxLength={2000}
                className={`${inputCls} h-auto py-2`}
              />
            </Field>
            {error && (
              <p className="col-span-2 text-[13px] text-[#ff8f8f]">{error}</p>
            )}
            <div className="col-span-2 flex justify-end gap-2 pt-1">
              <GhostButton type="button" onClick={() => setOpen(false)}>
                Cancel
              </GhostButton>
              <PrimaryButton disabled={pending}>
                {pending ? "Saving…" : "Add lead"}
              </PrimaryButton>
            </div>
          </form>
        </Panel>,
      )}
    </>
  );
}
