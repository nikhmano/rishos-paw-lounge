"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  IndianRupee,
  Mail,
  MessageCircle,
  PawPrint,
  QrCode,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  GhostButton,
  Panel,
  PrimaryButton,
  inputCls,
} from "@/components/crm/ui";
import type { Lead } from "@/components/crm/model";

type Kind = "qr" | "link";
type Step =
  | { at: "choose" }
  | { at: "amount"; kind: Kind }
  | { at: "show"; kind: Kind; amount: number }
  | { at: "paid"; amount: number; petId?: string };

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * "Collect Payment" on a lead: a QR to show the parent, or a payment link for their WhatsApp and
 * email. The screens only for now: no payment service is connected, so the QR and the link
 * aren't made yet. When one is, the "paid" step shows by itself and the pet moves into the Lounge.
 */
export function CollectPayment({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>({ at: "choose" });
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step.at === "amount") amountRef.current?.focus({ preventScroll: true });
  }, [step.at]);

  const close = () => {
    setOpen(false);
    setStep({ at: "choose" });
    setAmount("");
    setError("");
  };

  return (
    <>
      <PrimaryButton onClick={() => setOpen(true)}>
        <IndianRupee className="size-3.5" /> Collect Payment
      </PrimaryButton>

      {open &&
        portal(
          <Panel
            open={open}
            onClose={close}
            title="Collect payment"
            subtitle={`${lead.petName} · ${lead.parentName}`}
          >
            <div
              key={step.at}
              className="motion-safe:animate-[task-in_320ms_cubic-bezier(0.22,1,0.36,1)_both]"
            >
              {step.at === "choose" && (
                <div className="grid gap-3">
                  {(
                    [
                      [
                        "qr",
                        QrCode,
                        "QR code",
                        "Type the amount and show the code to the parent to scan.",
                      ],
                      [
                        "link",
                        Send,
                        "Send payment link",
                        "Type the amount. The link goes to their WhatsApp and email.",
                      ],
                    ] as const
                  ).map(([kind, Icon, title, body]) => (
                    <button
                      key={kind}
                      onClick={() => setStep({ at: "amount", kind })}
                      className="flex items-center gap-4 rounded-2xl border border-(--a-line) bg-(--a-panel) p-4 text-left transition-[border-color,transform] duration-200 hover:border-sun/50 active:scale-[0.99]"
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sun/15 text-sun">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[16px] font-semibold">
                          {title}
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-(--a-muted-2)">
                          {body}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {step.at === "amount" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const n = Number(amount.replace(/,/g, ""));
                    if (!Number.isFinite(n) || n < 1)
                      return setError("Type the amount in rupees.");
                    setError("");
                    setStep({ at: "show", kind: step.kind, amount: n });
                  }}
                >
                  <label
                    className="block text-[13px] font-medium text-(--a-muted)"
                    htmlFor="pay-amount"
                  >
                    Amount
                  </label>
                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[28px] font-semibold text-(--a-muted-2)">
                      ₹
                    </span>
                    <input
                      ref={amountRef}
                      id="pay-amount"
                      inputMode="numeric"
                      autoComplete="off"
                      value={amount}
                      onChange={(e) =>
                        setAmount(e.target.value.replace(/[^\d,]/g, ""))
                      }
                      placeholder="0"
                      className={cn(
                        inputCls,
                        "h-16 pl-11 text-[30px] font-semibold tabular-nums",
                      )}
                    />
                  </div>
                  {error && (
                    <p className="mt-3 text-[13px] text-[#f08a8a]">{error}</p>
                  )}
                  <div className="mt-5 flex gap-2">
                    <GhostButton
                      type="button"
                      onClick={() => setStep({ at: "choose" })}
                    >
                      <ArrowLeft className="size-3.5" /> Back
                    </GhostButton>
                    <PrimaryButton
                      type="submit"
                      className="flex-1 justify-center"
                    >
                      {step.kind === "qr"
                        ? "Show QR code"
                        : "Send payment link"}
                    </PrimaryButton>
                  </div>
                </form>
              )}

              {step.at === "show" && (
                <div className="flex flex-col items-center text-center">
                  <p className="text-[34px] font-semibold tracking-[-0.02em] tabular-nums">
                    {inr(step.amount)}
                  </p>
                  {step.kind === "qr" ? (
                    <>
                      <p className="text-[13px] text-(--a-muted-2)">
                        Ask {lead.parentName.split(" ")[0]} to scan with any UPI
                        app
                      </p>
                      {/* The payment QR goes here once a payment service is connected. */}
                      <div className="mt-4 flex aspect-square w-full max-w-[300px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-(--a-line) bg-(--a-panel) text-(--a-faint)">
                        <QrCode
                          className="size-16"
                          strokeWidth={1.25}
                          aria-hidden
                        />
                        <span className="text-[13px]">QR code</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[13px] text-(--a-muted-2)">
                        Payment link for {lead.parentName.split(" ")[0]}
                      </p>
                      <ul className="mt-5 w-full space-y-2 text-left">
                        <SentRow
                          icon={<MessageCircle className="size-4" />}
                          label="WhatsApp"
                          to={lead.phone}
                        />
                        <SentRow
                          icon={<Mail className="size-4" />}
                          label="Email"
                          to={lead.email || "No email on this lead"}
                        />
                      </ul>
                    </>
                  )}
                  <p
                    className="mt-5 inline-flex items-center gap-2 text-[13px] text-(--a-muted)"
                    role="status"
                  >
                    <span className="relative flex size-2.5">
                      <span className="absolute inline-flex size-full rounded-full bg-sun opacity-60 motion-safe:animate-ping" />
                      <span className="relative inline-flex size-2.5 rounded-full bg-sun" />
                    </span>
                    Waiting for the payment
                  </p>
                </div>
              )}

              {step.at === "paid" && (
                <div className="flex flex-col items-center py-6 text-center">
                  <span className="flex size-20 items-center justify-center rounded-full bg-[#1f9d55] motion-safe:animate-[paid-pop_520ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
                    <Check className="size-10 text-white" strokeWidth={3} />
                  </span>
                  <p className="mt-5 text-[26px] font-semibold tabular-nums">
                    Paid {inr(step.amount)}
                  </p>
                  <p className="mt-1 text-[14px] text-(--a-muted-2)">
                    {lead.petName} is now in the Lounge as a guest.
                  </p>
                  <PrimaryButton
                    className="mt-6"
                    onClick={() => {
                      close();
                      if (step.petId)
                        router.push(`/crm/guests?open=${step.petId}`);
                    }}
                  >
                    <PawPrint className="size-3.5" /> Open in Lounge
                  </PrimaryButton>
                </div>
              )}
            </div>
          </Panel>,
        )}
    </>
  );
}

/** The lead panel's slide-in would trap a fixed panel inside it; render at the top of the back office. */
function portal(node: React.ReactNode) {
  const root =
    typeof document === "undefined" ? null : document.querySelector(".admin");
  return root ? createPortal(node, root) : node;
}

function SentRow({
  icon,
  label,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  to: string;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-(--a-line) bg-(--a-panel) px-3.5 py-3">
      <span className="flex size-8 items-center justify-center rounded-lg bg-sun/15 text-sun">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium">{label}</span>
        <span className="block truncate text-[12.5px] text-(--a-muted-2)">
          {to}
        </span>
      </span>
    </li>
  );
}
