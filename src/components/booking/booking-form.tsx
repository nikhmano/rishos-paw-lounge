"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Loader2, MapPin } from "lucide-react";
import { bookVisit, saveDetails, type FieldErrors } from "@/app/actions/booking";
import { captureAttribution, newEventId, trackPixel, type Attribution } from "@/lib/track";
import { hourLabel, isBookable, istHourNow, nextDays, slotGroups, type DayOption } from "@/lib/slots";
import { business, whatsappLink } from "@/content/site";
import { cn } from "@/lib/utils";

type PetType = "dog" | "cat" | "other";
const weights = ["Under 10 kg", "10–25 kg", "25–40 kg", "Over 40 kg"];
const steps = ["Your pet", "Your details", "Visit time"];

export function BookingForm({ page = "home", id }: { page?: string; id?: string }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  // Read once on load (the browser keeps the first ad click's UTM tags); nothing renders from it.
  const [attr] = useState<Attribution>(() => (typeof window === "undefined" ? {} : captureAttribution()));

  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState<PetType | null>(null);
  const [petWeight, setPetWeight] = useState<string | null>(null);
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [lead, setLead] = useState<{ leadId: string; token: string } | null>(null);

  // Dates are worked out in the browser when step 3 opens, never at build time.
  const [days, setDays] = useState<DayOption[]>([]);
  const [date, setDate] = useState("");
  const [group, setGroup] = useState<(typeof slotGroups)[number]["id"]>("afternoon");
  const [hour, setHour] = useState<number | null>(null);
  const [booked, setBooked] = useState<string | null>(null);

  const startedRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  /** Worked out when step 3 opens, so the dates are always today's, never the build's. */
  const prepareSlots = () => {
    const d = nextDays();
    const h = istHourNow();
    setDays(d);
    setHour(null);
    // Late at night, default to tomorrow morning.
    setDate(h >= 22 ? d[1].iso : d[0].iso);
    setGroup(h < 11 || h >= 22 ? "morning" : h < 17 ? "afternoon" : "evening");
  };

  // Move focus to the step heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (!startedRef.current) return;
    const h = headingRef.current;
    h?.focus({ preventScroll: true });
    h?.closest("[data-booking]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step, booked]);

  const clear = (key: string) =>
    setErrors((e) => {
      if (!e[key]) return e;
      const rest = { ...e };
      delete rest[key];
      return rest;
    });

  const go = (next: number) => {
    startedRef.current = true;
    setDir(next > step ? 1 : -1);
    setErrors({});
    setMessage(null);
    setStep(next);
  };

  const submitPet = () => {
    const e: FieldErrors = {};
    if (!petName.trim()) e.petName = "Tell us your pet's name";
    if (!petType) e.petType = "Pick dog, cat or other";
    if (petType === "dog" && !petWeight) e.petWeight = "Pick a rough weight";
    setErrors(e);
    if (Object.keys(e).length === 0) go(1);
  };

  const submitDetails = () => {
    const eventId = newEventId("lead");
    startTransition(async () => {
      const res = await saveDetails({
        petName,
        petType,
        petWeight: petType === "dog" ? petWeight ?? undefined : undefined,
        parentName,
        phone,
        email,
        page,
        sourceUrl: window.location.href,
        eventId,
        attribution: attr,
      });
      if (!res.ok) {
        setErrors(res.errors);
        setMessage(res.message ?? null);
        const backToPet = ["petName", "petType", "petWeight"].some((k) => res.errors[k]);
        if (backToPet) setStep(0);
        return;
      }
      trackPixel("Lead", { content_name: "Free visit", pet_type: petType }, eventId);
      setLead({ leadId: res.leadId, token: res.token });
      prepareSlots();
      go(2);
    });
  };

  const submitVisit = () => {
    if (!lead) return go(1);
    if (hour === null) {
      setErrors({ hour: "Pick a time that suits you" });
      return;
    }
    const eventId = newEventId("visit");
    startTransition(async () => {
      const res = await bookVisit({
        leadId: lead.leadId,
        token: lead.token,
        date,
        hour,
        eventId,
        sourceUrl: window.location.href,
      });
      if (!res.ok) {
        setMessage(res.message);
        return;
      }
      trackPixel("Schedule", { content_name: "Free visit", pet_type: petType }, eventId);
      startedRef.current = true;
      setBooked(res.visitLabel);
    });
  };

  const activeGroup = slotGroups.find((g) => g.id === group)!;
  const variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 24 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -24 }),
  };

  if (booked) {
    return (
      <div id={id} data-booking className="rounded-2xl bg-paper p-6 shadow-[0_30px_80px_-40px_rgba(18,28,74,0.45)] ring-1 ring-line sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-sun text-navy-deep">
          <Check className="size-6" strokeWidth={3} aria-hidden />
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-3xl font-medium text-navy-deep outline-none">
          See you and {petName} on {booked}.
        </h3>
        <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">
          We&apos;ve emailed the details and our price list to <strong className="text-ink">{email}</strong>. Bring{" "}
          {petName}&apos;s vaccination card along.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="btn btn-navy">
            <MapPin className="size-4" aria-hidden /> Get directions
          </a>
          <a
            href={whatsappLink(`Hi, I've booked a visit for ${petName} on ${booked}.`)}
            target="_blank"
            rel="noopener"
            className="btn btn-ghost text-navy"
          >
            Message us on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div id={id} data-booking className="min-w-0 rounded-2xl bg-paper p-5 shadow-[0_30px_80px_-40px_rgba(18,28,74,0.45)] ring-1 ring-line sm:p-8">
      {/* Progress */}
      <ol className="grid grid-cols-3 gap-2" aria-label="Booking steps">
        {steps.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            <div className={cn("h-1.5 rounded-full transition-colors duration-500", i <= step ? "bg-navy" : "bg-sand")} />
            <span className={cn("mt-2 block text-[12px] font-semibold", i === step ? "text-navy" : "text-muted-ink")}>
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      <form
        noValidate
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === 0) submitPet();
          else if (step === 1) submitDetails();
          else submitVisit();
        }}
      >
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {step === 0 && (
              <fieldset className="min-w-0 space-y-5">
                <legend className="contents">
                  <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-medium text-navy-deep outline-none">
                    Who&apos;s coming to stay?
                  </h3>
                </legend>
                <Field label="Pet's name" error={errors.petName} htmlFor="petName">
                  <input
                    id="petName"
                    autoComplete="off"
                    value={petName}
                    onChange={(e) => {
                      setPetName(e.target.value);
                      clear("petName");
                    }}
                    placeholder="Bruno"
                    className={inputCls(!!errors.petName)}
                    aria-invalid={!!errors.petName}
                  />
                </Field>
                <div>
                  <span id="petType-label" className="mb-2 block text-[14px] font-semibold text-ink">
                    Pet type
                  </span>
                  <div role="radiogroup" aria-labelledby="petType-label" className="grid grid-cols-3 gap-2">
                    {(["dog", "cat", "other"] as const).map((t) => (
                      <Choice
                        key={t}
                        selected={petType === t}
                        onClick={() => {
                          setPetType(t);
                          clear("petType");
                          if (t !== "dog") setPetWeight(null);
                        }}
                      >
                        {t === "dog" ? "Dog" : t === "cat" ? "Cat" : "Other"}
                      </Choice>
                    ))}
                  </div>
                  <FieldError msg={errors.petType} />
                </div>
                <AnimatePresence initial={false}>
                  {petType === "dog" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <span id="weight-label" className="mb-2 block text-[14px] font-semibold text-ink">
                        Rough weight
                      </span>
                      <div role="radiogroup" aria-labelledby="weight-label" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {weights.map((w) => (
                          <Choice key={w} selected={petWeight === w} onClick={() => {
                            setPetWeight(w);
                            clear("petWeight");
                          }}>
                            {w}
                          </Choice>
                        ))}
                      </div>
                      <FieldError msg={errors.petWeight} />
                    </motion.div>
                  )}
                </AnimatePresence>
                <button type="submit" className="btn btn-sun w-full">
                  Next: your details <ArrowRight className="size-4" aria-hidden />
                </button>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset className="min-w-0 space-y-5" disabled={pending}>
                <legend className="contents">
                  <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-medium text-navy-deep outline-none">
                    Where should we send {petName ? `${petName}'s` : "the"} visit details?
                  </h3>
                </legend>
                <Field label="Your name" error={errors.parentName} htmlFor="parentName">
                  <input
                    id="parentName"
                    autoComplete="name"
                    value={parentName}
                    onChange={(e) => {
                      setParentName(e.target.value);
                      clear("parentName");
                    }}
                    className={inputCls(!!errors.parentName)}
                    aria-invalid={!!errors.parentName}
                  />
                </Field>
                <Field label="Mobile number" error={errors.phone} htmlFor="phone" hint="For the visit confirmation on WhatsApp">
                  <div className={cn(inputCls(!!errors.phone), "flex items-center gap-2 p-0 focus-within:ring-2 focus-within:ring-navy")}>
                    <span className="pl-4 text-[16px] text-muted-ink">+91</span>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/[^\d\s-]/g, "").slice(0, 12));
                        clear("phone");
                      }}
                      placeholder="98450 12345"
                      className="h-full min-w-0 flex-1 bg-transparent pr-4 outline-none"
                      aria-invalid={!!errors.phone}
                    />
                  </div>
                </Field>
                <Field label="Email" error={errors.email} htmlFor="email" hint="We'll email you our price list">
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clear("email");
                    }}
                    className={inputCls(!!errors.email)}
                    aria-invalid={!!errors.email}
                  />
                </Field>
                {message && <p role="alert" className="text-[14px] font-medium text-destructive">{message}</p>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => go(0)} className="btn btn-ghost px-4 text-navy" aria-label="Back to your pet">
                    <ArrowLeft className="size-4" aria-hidden />
                  </button>
                  <button type="submit" className="btn btn-sun flex-1">
                    {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                    Next: pick a time <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>
                <p className="text-[12.5px] leading-snug text-muted-ink">
                  We only use your details to arrange the visit.{" "}
                  <a href="/privacy" className="underline underline-offset-2">Privacy policy</a>
                </p>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset className="min-w-0 space-y-5" disabled={pending}>
                <legend className="contents">
                  <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-medium text-navy-deep outline-none">
                    When can you come by?
                  </h3>
                </legend>
                <p className="text-[14.5px] text-muted-ink">We&apos;re open for visits round the clock. It takes about 15 minutes.</p>
                <div>
                  <span id="day-label" className="mb-2 block text-[14px] font-semibold text-ink">Day</span>
                  <div
                    role="radiogroup"
                    aria-labelledby="day-label"
                    className="-mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8"
                  >
                    {days.map((d) => (
                      <button
                        key={d.iso}
                        type="button"
                        role="radio"
                        aria-checked={date === d.iso}
                        onClick={() => {
                          setDate(d.iso);
                          setHour(null);
                        }}
                        className={cn(
                          "flex min-w-[68px] shrink-0 snap-start flex-col items-center rounded-xl border px-3 py-2.5 transition-colors",
                          date === d.iso ? "border-navy bg-navy text-white" : "border-line bg-cream text-ink hover:border-navy/40",
                        )}
                      >
                        <span className="text-[11.5px] font-semibold uppercase tracking-wide opacity-80">{d.weekday}</span>
                        <span className="text-xl font-semibold leading-tight">{d.day}</span>
                        <span className="text-[12px] opacity-80">{d.month}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span id="time-label" className="mb-2 block text-[14px] font-semibold text-ink">Time</span>
                  <div className="mb-3 grid grid-cols-4 gap-1 rounded-full bg-sand p-1" role="tablist" aria-label="Part of day">
                    {slotGroups.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        role="tab"
                        aria-selected={group === g.id}
                        onClick={() => setGroup(g.id)}
                        className={cn(
                          "min-h-10 rounded-full px-1 text-[13px] font-semibold transition-colors",
                          group === g.id ? "bg-paper text-navy shadow-sm" : "text-muted-ink hover:text-ink",
                        )}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                  <div role="radiogroup" aria-labelledby="time-label" className="grid grid-cols-3 gap-2">
                    {activeGroup.hours.map((h) => {
                      const ok = isBookable(date, h);
                      return (
                        <Choice key={h} selected={hour === h} disabled={!ok} onClick={() => {
                            setHour(h);
                            clear("hour");
                          }}>
                          {hourLabel(h)}
                        </Choice>
                      );
                    })}
                  </div>
                  <FieldError msg={errors.hour} />
                </div>
                {message && <p role="alert" className="text-[14px] font-medium text-destructive">{message}</p>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => go(1)} className="btn btn-ghost px-4 text-navy" aria-label="Back to your details">
                    <ArrowLeft className="size-4" aria-hidden />
                  </button>
                  <button type="submit" className="btn btn-sun flex-1">
                    {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                    Book my free visit
                  </button>
                </div>
              </fieldset>
            )}
          </motion.div>
        </AnimatePresence>
      </form>
    </div>
  );
}

function inputCls(invalid: boolean) {
  return cn(
    "h-13 w-full rounded-xl border bg-cream px-4 text-[16px] text-ink transition-colors placeholder:text-muted-ink/60 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-navy",
    invalid ? "border-destructive" : "border-input",
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between gap-3 text-[14px] font-semibold text-ink">
        {label}
        {hint && <span className="text-[12.5px] font-normal text-muted-ink">{hint}</span>}
      </label>
      {children}
      <FieldError msg={error} />
    </div>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p role="alert" className="mt-1.5 text-[13.5px] font-medium text-destructive">
      {msg}
    </p>
  );
}

function Choice({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "min-h-12 rounded-xl border px-3 text-[15px] font-semibold transition-all active:scale-[0.98]",
        selected
          ? "border-navy bg-navy text-white"
          : "border-line bg-cream text-ink hover:-translate-y-px hover:border-navy/40",
        disabled && "cursor-not-allowed opacity-35 hover:translate-y-0 hover:border-line",
      )}
    >
      {children}
    </button>
  );
}
