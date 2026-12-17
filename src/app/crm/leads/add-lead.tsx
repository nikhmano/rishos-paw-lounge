"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import {
  AtSign,
  CalendarCheck,
  CalendarClock,
  Cat,
  Dog,
  Ellipsis,
  Footprints,
  MessageCircle,
  PawPrint,
  Phone,
  Plus,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { GhostButton, Panel, PrimaryButton } from "@/components/crm/ui";
import { LEAD_SOURCES, fmtDateTime, fromLocalInput } from "@/components/crm/model";
import { addLead } from "../actions";

type Source = (typeof LEAD_SOURCES)[number];
const SOURCE_ICON: Record<Source, LucideIcon> = {
  "Phone call": Phone,
  "Walk-in": Footprints,
  WhatsApp: MessageCircle,
  Instagram: AtSign,
  Google: Search,
  Referral: Users,
  Other: Ellipsis,
};
const PETS = [
  ["dog", "Dog", Dog],
  ["cat", "Cat", Cat],
  ["other", "Other", PawPrint],
] as const;

const big =
  "h-12 w-full rounded-xl border border-(--a-line) bg-(--a-bg) px-3.5 text-[15px] text-(--a-ink) outline-none transition-[border-color,box-shadow] placeholder:text-(--a-faint) focus:border-sun/60 focus:ring-4 focus:ring-sun/10";

/** "Add lead": for parents who call, walk in or message instead of using the website. */
export function AddLead({ trigger }: { trigger?: (open: () => void) => ReactNode } = {}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [source, setSource] = useState<Source>("Phone call");
  const [petType, setPetType] = useState<"dog" | "cat" | "other">("dog");
  const [visit, setVisit] = useState<"none" | "booked">("none");
  const router = useRouter();
  const walkIn = source === "Walk-in";

  const close = () => {
    setOpen(false);
    setError("");
    setSource("Phone call");
    setPetType("dog");
    setVisit("none");
  };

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
          onClose={close}
          title="New lead"
          subtitle="A parent who called, walked in or messaged."
          footer={
            <>
              <GhostButton type="button" onClick={close}>
                Cancel
              </GhostButton>
              <PrimaryButton form="add-lead" disabled={pending}>
                <Plus className="size-3.5" /> {pending ? "Adding…" : "Add lead"}
              </PrimaryButton>
            </>
          }
        >
          <form
            id="add-lead"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const get = (k: string) => String(fd.get(k) ?? "").trim();
              const at = !walkIn && visit === "booked" ? get("visit") : "";
              if (!walkIn && visit === "booked" && !at) return setError("Pick the visit date and time.");
              const visitAt = at ? fromLocalInput(at) : undefined;
              if (at && !Number.isFinite(visitAt)) return setError("Check the visit date and time.");
              setError("");
              start(async () => {
                const r = await addLead({
                  parentName: get("parentName"),
                  phone: get("phone"),
                  email: get("email"),
                  petName: get("petName"),
                  petType,
                  source,
                  visitAt,
                  visitLabel: visitAt ? fmtDateTime(visitAt) : undefined,
                  notes: get("notes"),
                });
                if (!r.ok) return setError(r.error);
                if ("duplicate" in r && r.duplicate)
                  toast.message(
                    walkIn
                      ? "This number is already a lead. Marked as visited and opened."
                      : "This number is already a lead. Opening it.",
                  );
                else toast.success(`${get("parentName")} added`);
                close();
                router.push(`/crm/leads?open=${r.id}`);
              });
            }}
          >
            <Section title="How they reached you">
              <div className="flex flex-wrap gap-2">
                {LEAD_SOURCES.map((s) => {
                  const Icon = SOURCE_ICON[s];
                  return (
                    <Chip key={s} on={source === s} onClick={() => setSource(s)}>
                      <Icon className="size-4" aria-hidden /> {s}
                    </Chip>
                  );
                })}
              </div>
            </Section>

            <Section title="Parent">
              <div className="grid gap-3">
                <Label text="Name">
                  <input name="parentName" required maxLength={80} autoComplete="off" placeholder="Full name" className={big} />
                </Label>
                <Label text="Phone">
                  <input name="phone" required type="tel" inputMode="tel" maxLength={20} placeholder="98450 12345" className={cn(big, "tabular-nums")} />
                </Label>
                <Label text="Email" optional>
                  <input name="email" type="email" maxLength={120} placeholder="name@email.com" className={big} />
                </Label>
              </div>
            </Section>

            <Section title="Pet">
              <div className="grid gap-3">
                <Label text="Name">
                  <input name="petName" required maxLength={60} autoComplete="off" placeholder="What they call them" className={big} />
                </Label>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Kind of pet">
                  {PETS.map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={petType === id}
                      onClick={() => setPetType(id)}
                      className={cn(
                        "flex h-16 flex-col items-center justify-center gap-1 rounded-xl border text-[13px] font-semibold transition-[border-color,background-color] duration-200",
                        petType === id ? "border-sun/60 bg-sun/10 text-(--a-ink)" : "border-(--a-line) bg-(--a-panel) text-(--a-muted) hover:border-(--a-muted-2)",
                      )}
                    >
                      <Icon className={cn("size-5", petType === id && "text-sun")} aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </Section>

            <Section title="Visit">
              {walkIn ? (
                <p className="flex items-center gap-3 rounded-xl border border-[#1f9d55]/40 bg-[#1f9d55]/10 px-3.5 py-3 text-[14px]">
                  <Footprints className="size-5 shrink-0 text-[#5fd08a]" aria-hidden />
                  They&apos;re here now, so this counts as a visit.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Chip big on={visit === "none"} onClick={() => setVisit("none")}>
                      <CalendarClock className="size-4" aria-hidden /> Not booked yet
                    </Chip>
                    <Chip big on={visit === "booked"} onClick={() => setVisit("booked")}>
                      <CalendarCheck className="size-4" aria-hidden /> Visit booked
                    </Chip>
                  </div>
                  {visit === "booked" && (
                    <input
                      name="visit"
                      type="datetime-local"
                      aria-label="Visit date and time"
                      className={cn(big, "mt-2.5 motion-safe:animate-[task-in_280ms_cubic-bezier(0.22,1,0.36,1)_both]")}
                    />
                  )}
                </>
              )}
            </Section>

            <Section title="Notes" optional>
              <textarea
                name="notes"
                rows={3}
                maxLength={2000}
                placeholder="What they asked about, dates they have in mind"
                className={cn(big, "h-auto py-3 leading-snug")}
              />
            </Section>

            {error && <p className="mt-5 rounded-xl bg-[#f08a8a]/10 px-3.5 py-2.5 text-[13.5px] text-[#f08a8a]">{error}</p>}
          </form>
        </Panel>,
      )}
    </>
  );
}

function Section({ title, optional, children }: { title: string; optional?: boolean; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-0">
      <h3 className="mb-2.5 text-[12px] font-semibold tracking-wide text-(--a-muted-2) uppercase">
        {title}
        {optional && <span className="ml-1.5 font-normal tracking-normal normal-case">(optional)</span>}
      </h3>
      {children}
    </section>
  );
}

function Label({ text, optional, children }: { text: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-(--a-muted)">
        {text}
        {optional && <span className="text-(--a-faint)"> (optional)</span>}
      </span>
      {children}
    </label>
  );
}

function Chip({ on, onClick, big = false, children }: { on: boolean; onClick: () => void; big?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-[border-color,background-color,color] duration-200",
        big ? "h-12 rounded-xl" : "h-10",
        on ? "border-sun/60 bg-sun/10 text-(--a-ink) [&_svg]:text-sun" : "border-(--a-line) bg-(--a-panel) text-(--a-muted) hover:border-(--a-muted-2)",
      )}
    >
      {children}
    </button>
  );
}
