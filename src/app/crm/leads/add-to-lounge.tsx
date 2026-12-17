"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, Copy, Mail, MessageCircle, PawPrint } from "lucide-react";
import { toast } from "sonner";
import { GhostButton, Panel, PrimaryButton } from "@/components/crm/ui";
import { hello, useMyName } from "@/components/crm/access";
import { waLink, type Lead } from "@/components/crm/model";
import { addToLounge } from "../actions";
import {
  StayAsk,
  rangeWords,
  stayAskError,
  stayWords,
  type StayAskValue,
} from "./stay-ask";

type Done = {
  petId: string;
  formUrl: string;
  emailed: boolean;
  formDone: boolean;
  stay: StayAskValue;
};

/** The WhatsApp message that carries the details form. */
export const formMessage = (
  me: string,
  lead: Pick<Lead, "parentName" | "petName">,
  url: string,
) =>
  `${hello(me)} Thank you for booking ${lead.petName}'s stay with us. Please fill in ${lead.petName}'s details and add a photo here, so we can look after them properly: ${url}`;

/**
 * "Add to Lounge": asks the stay (boarding or day care, which day to which) and the amount
 * collected, makes the pet a guest with that booking, then sends the parent the details form.
 */
export function AddToLounge({
  lead,
  now,
  onAdded,
  onLeave,
}: {
  lead: Lead;
  now: number;
  onAdded: () => void;
  onLeave: () => void;
}) {
  const me = useMyName();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stay, setStay] = useState<StayAskValue>({
    kind: "boarding",
    amount: "",
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [pending, start] = useTransition();

  const close = () => {
    setOpen(false);
    setError("");
    if (done) {
      setDone(null);
      onLeave();
    }
  };

  const save = () => {
    const problem = stayAskError(stay, "the amount collected");
    if (problem) return setError(problem);
    setError("");
    start(async () => {
      const r = await addToLounge(lead._id, {
        kind: stay.kind,
        from: stay.from!,
        to: stay.to!,
        amount: Number(stay.amount.replace(/,/g, "")),
      });
      if (!r.ok || !r.id || !r.formUrl)
        return setError(r.ok ? "That didn't save. Try again." : r.error);
      onAdded();
      setDone({
        petId: r.id,
        formUrl: r.formUrl,
        emailed: Boolean(r.emailed),
        formDone: Boolean(r.formDone),
        stay,
      });
    });
  };

  const panel = (
    <Panel
      open={open}
      onClose={close}
      title={done ? `${lead.petName} is in the Lounge` : "Add to Lounge"}
      subtitle={`${lead.petName} · ${lead.parentName}`}
      footer={
        done ? (
          <PrimaryButton
            onClick={() => {
              const id = done.petId;
              close();
              router.push(`/crm/guests?open=${id}`);
            }}
          >
            <PawPrint className="size-3.5" /> Open in Lounge
          </PrimaryButton>
        ) : (
          <>
            <GhostButton onClick={close}>Cancel</GhostButton>
            <PrimaryButton disabled={pending} onClick={save}>
              <PawPrint className="size-3.5" />{" "}
              {pending ? "Adding…" : "Add to Lounge"}
            </PrimaryButton>
          </>
        )
      }
    >
      <div
        key={done ? "done" : "ask"}
        className="motion-safe:animate-[task-in_320ms_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        {!done ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <StayAsk
              value={stay}
              onChange={setStay}
              now={now}
              amountLabel="Amount collected"
            />
            {error && (
              <p className="mt-4 text-[13px] text-[#f08a8a]">{error}</p>
            )}
          </form>
        ) : (
          <div>
            <div className="flex items-center gap-4 rounded-2xl border border-(--a-line) bg-(--a-panel) p-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#1f9d55] motion-safe:animate-[paid-pop_520ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
                <Check className="size-6 text-white" strokeWidth={3} />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold">
                  {done.stay.kind === "boarding" ? "Boarding" : "Day care"} ·{" "}
                  {stayWords(done.stay)}
                </span>
                <span className="block text-[13px] text-(--a-muted-2) tabular-nums">
                  {rangeWords(done.stay)} · ₹
                  {Number(done.stay.amount.replace(/,/g, "")).toLocaleString(
                    "en-IN",
                  )}{" "}
                  collected
                </span>
              </span>
            </div>

            {done.formDone ? (
              <p className="mt-6 text-[14px] text-(--a-muted)">
                {lead.parentName.split(" ")[0]} has already filled in{" "}
                {lead.petName}&apos;s details.
              </p>
            ) : (
              <>
                <h3 className="mt-7 text-[16px] font-semibold">
                  Send {lead.parentName.split(" ")[0]} the details form
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-(--a-muted-2)">
                  They add {lead.petName}&apos;s photo, food, health and
                  behaviour. It shows on the profile the moment they send it.
                </p>
                <a
                  href={waLink(lead.phone, formMessage(me, lead, done.formUrl))}
                  target="_blank"
                  rel="noopener"
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25d366] text-[15px] font-semibold text-[#06301a] transition-transform active:scale-[0.99]"
                >
                  <MessageCircle className="size-5" /> Send on WhatsApp
                </a>
                <p className="mt-3 flex items-center gap-2 text-[13px] text-(--a-muted)">
                  <Mail
                    className="size-4 shrink-0 text-(--a-muted-2)"
                    aria-hidden
                  />
                  {done.emailed
                    ? `Emailed to ${lead.email}`
                    : "No email on this lead, so WhatsApp only"}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard
                      ?.writeText(done.formUrl)
                      .then(() => toast.success("Link copied"))
                  }
                  className="mt-2 flex items-center gap-2 text-[13px] text-(--a-muted) hover:text-(--a-ink)"
                >
                  <Copy
                    className="size-4 shrink-0 text-(--a-muted-2)"
                    aria-hidden
                  />{" "}
                  Copy the form link
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </Panel>
  );

  return (
    <>
      <GhostButton onClick={() => setOpen(true)}>
        <PawPrint className="size-3.5" /> Add to Lounge
      </GhostButton>
      {open &&
        (typeof document !== "undefined" && document.querySelector(".admin")
          ? createPortal(panel, document.querySelector(".admin")!)
          : panel)}
    </>
  );
}
