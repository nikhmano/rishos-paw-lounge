"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowLeft } from "lucide-react";
import { saveChat } from "@/app/actions/kuldeep";
import beagle from "@/assets/breeds/beagle.webp";
import germanShepherd from "@/assets/breeds/german-shepherd.webp";
import goldenRetriever from "@/assets/breeds/golden-retriever.webp";
import indianPariah from "@/assets/breeds/indian-pariah.webp";
import indieCat from "@/assets/breeds/indie-cat.webp";
import labradorRetriever from "@/assets/breeds/labrador-retriever.webp";
import pomeranian from "@/assets/breeds/pomeranian.webp";
import rottweiler from "@/assets/breeds/rottweiler.webp";
import shihTzu from "@/assets/breeds/shih-tzu.webp";
import siberianHusky from "@/assets/breeds/siberian-husky.webp";
import lawnByDay from "@/assets/photos/side-lawn-palms.webp";
import lawnByNight from "@/assets/photos/festive/side-lawn-palms-night.webp";
import { GuestCard, GuestStrip } from "@/components/chat/guest-card";
import { ASK_KULDEEP, OPEN_CHAT, openings, type Opening } from "@/components/chat/open-chat";
import { LightString } from "@/components/festive/light-string";
import type { ChatAnswer } from "@/app/api/chat/route";
import { MAX_CHARS, MAX_LINES, nextStep, react, readField, stepFor, toDetails, type Answers, type Field, type StepId } from "@/content/kuldeep-flow";
import { english, holdNumbers, voiceIn, type Phrase, type Voice, type Words } from "@/content/kuldeep-phrases";
import { season } from "@/content/season";
import { business } from "@/content/site";
import { istToday } from "@/lib/slots";
import { captureAttribution, trackPixel } from "@/lib/track";
import { cn } from "@/lib/utils";

const photos: Record<string, StaticImageData> = {
  beagle, germanShepherd, goldenRetriever, indianPariah, indieCat, labradorRetriever, pomeranian, rottweiler, shihTzu, siberianHusky,
};

const breedPhotos = Object.fromEntries(stepFor("breed", {}).options!.map((o) => [o.set.breed, o.photo ?? ""]));

type Line = { who: "kuldeep" | "you"; text: string };
type Talk = { answers: Answers; lines: Line[] };
type Saving = "idle" | "saving" | "failed";

/** An unfinished chat, kept in this tab only, so a refresh carries on where they stopped. */
const KEPT = "kuldeep-2";
type Kept = { day: string; lang: string; open: boolean; talk: Talk; past: Talk[]; saved?: ReturnType<typeof toDetails> };

function readKept(): Kept | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? "null") as Kept | null;
    return kept?.day === istToday() ? kept : null; // yesterday's dates may no longer be on offer
  } catch {
    return null;
  }
}

const isComplete = (id: StepId) => id === "seeFirst" || id === "done";

/** The conversation as Claude reads it, starting with something the visitor said. */
function forClaude(lines: Line[], question: string) {
  const tail = lines.slice(1 - MAX_LINES);
  const first = tail.findIndex((l) => l.who === "you");
  return [...(first < 0 ? [] : tail.slice(first)), { who: "you", text: question } as Line].map((l) => ({
    role: l.who === "you" ? ("user" as const) : ("assistant" as const),
    content: l.text,
  }));
}

/** Down to the newest reply or question, but never so far that a long list of choices pushes it off the top. */
function toQuestion(log: HTMLElement | null) {
  const turn = log?.querySelector<HTMLElement>(".desk-reply, .desk-turn");
  if (log && turn) log.scrollTop = Math.min(log.scrollHeight, turn.offsetTop - log.offsetTop - 36);
}

/** Adds an answer: the question it belongs to, what they said, and Kuldeep's word on it. */
function answer(talk: Talk, set: Partial<Answers>, v: Voice, said?: string): Talk {
  const answers = { ...talk.answers, ...set };
  const lines = [...talk.lines];
  if (said) {
    if (lines.length || talk.answers.intent) lines.push({ who: "kuldeep", text: stepFor(nextStep(talk.answers), talk.answers, v).ask });
    lines.push({ who: "you", text: said });
  }
  const word = react(set, answers, v);
  if (word) lines.push({ who: "kuldeep", text: word });
  return { answers, lines };
}

/** Replies that have finished typing, so going back or reopening shows them whole. */
const typed = new WeakSet<Line>();

/** A reply typing itself out. Its full space is held from the start, so nothing below it moves. */
function Typing({ line }: { line: Line }) {
  // Whole letters, not code units: Hindi and Kannada vowel signs must stay with their consonant.
  const [letters] = useState(() => Array.from(new Intl.Segmenter().segment(line.text), (s) => s.segment));
  const [shown, setShown] = useState(() => (typed.has(line) || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? letters.length : 0));
  const done = shown >= letters.length;
  useEffect(() => {
    if (done) {
      typed.add(line);
      return;
    }
    // About 45 letters a second, quicker for long replies so none takes much over two seconds.
    const pace = Math.min(22, 2200 / letters.length);
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(t) {
      setShown(Math.min(letters.length, Math.max(0, Math.floor((t - began) / pace))));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [done, letters, line]);
  if (done) return line.text;
  return (
    <>
      <span className="sr-only">{line.text}</span>
      <span aria-hidden>
        {letters.slice(0, shown).join("")}
        <span className="desk-caret" />
        <span className="opacity-0">{letters.slice(shown).join("")}</span>
      </span>
    </>
  );
}

/**
 * Kuldeep's front desk, the landing page's only way in. One question at a time, most of them a
 * tap, and beside them a card with what he knows so far. Every link to #book opens it; a link's
 * data-ask picks where it starts (see `openings`). The questions live in kuldeep-flow.ts.
 */
export function Kuldeep() {
  const [open, setOpen] = useState(false);
  const [talk, setTalk] = useState<Talk>({ answers: {}, lines: [] });
  const [past, setPast] = useState<Talk[]>([]);
  const [saving, setSaving] = useState<Saving>("idle");
  const [bookedFor, setBookedFor] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [asking, setAsking] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ text: Phrase; question: string } | null>(null);
  const [voice, setVoice] = useState(english);
  const [holding, setHolding] = useState(false);
  const speaking = useRef(english);
  const wanted = useRef("en");
  const now = useRef(talk);
  const saved = useRef<ReturnType<typeof toDetails>>(undefined);
  const busy = useRef(false);
  const ready = useRef(false);
  const desk = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLHeadingElement>(null);

  const go = useCallback((next: Talk) => {
    now.current = next;
    setTalk(next);
  }, []);

  /** Switches every question and button to the language they type in. If that fails, English. */
  const speak = useCallback(async (lang: string) => {
    wanted.current = lang;
    const adopt = (words: Words) => {
      speaking.current = lang === "en" ? english : voiceIn(lang, words);
      setVoice(speaking.current);
    };
    if (lang === speaking.current.lang) return;
    if (lang === "en") {
      setHolding(false);
      return adopt({});
    }
    // The buttons wait for their words, but never for long.
    setHolding(true);
    const enough = window.setTimeout(() => setHolding(false), 5000);
    const words = await fetch(`/api/words?lang=${lang}`, { signal: AbortSignal.timeout(30_000) })
      .then((res) => (res.ok ? (res.json() as Promise<Words>) : null))
      .catch(() => null);
    window.clearTimeout(enough);
    if (wanted.current !== lang) return; // they have moved on to another language
    if (words) adopt(words);
    else {
      speaking.current = english;
      setVoice(english);
    }
    setHolding(false);
  }, []);

  /** Sends the lead once every question has its answer, and again only if something changed. */
  const save = useCallback(async () => {
    const { answers, lines } = now.current;
    const details = toDetails(answers);
    if (busy.current || !isComplete(nextStep(answers)) || JSON.stringify(details) === JSON.stringify(saved.current)) return;
    busy.current = true;
    setSaving("saving");
    const res = await saveChat({
      details,
      saved: saved.current,
      sourceUrl: window.location.href.slice(0, 600),
      attribution: captureAttribution(),
    }).catch(() => ({ ok: false, reason: "failed" }) as const);
    busy.current = false;
    if (res.ok) {
      saved.current = details;
      setSaving("idle");
      setPast([]); // it is with the team now, so there is nothing to step back into
      setBookedFor(details.visitDate && `${details.visitDate} ${details.visitHour}`);
      for (const e of res.events) trackPixel(e.name, { content_name: "Free visit" }, e.id);
    } else if (res.reason === "slot") {
      setSaving("idle");
      setPast([]);
      go({
        answers: { ...answers, visitDate: undefined, visitPart: undefined, visitHour: undefined },
        lines: [...lines, { who: "kuldeep", text: speaking.current.say("That time has just gone. Let's find another.") }],
      });
    } else setSaving("failed");
  }, [go]);

  const say = useCallback(
    (set: Partial<Answers>, said?: string) => {
      if (busy.current) return;
      const before = now.current;
      setProblem(null);
      setPast((p) => [...p, before]);
      go(answer(before, set, speaking.current, said));
      void save();
    },
    [go, save],
  );

  /** A question in their own words: the one thing Claude answers. */
  const ask = async (question: string) => {
    if (busy.current) return;
    busy.current = true;
    setProblem(null);
    setAsking(question);
    const before = now.current;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: forClaude(before.lines, question) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { language, reply, wants, petType, petName, breed } = (await res.json()) as ChatAnswer;
      const a = before.answers;
      void speak(language);
      setPast((p) => [...p, before]);
      go({
        // What they mentioned about their pet needn't be asked again. What they tapped stays.
        answers: {
          ...a,
          petType: a.petType ?? petType ?? undefined,
          petName: a.petName ?? petName ?? undefined,
          breed: a.breed ?? breed ?? undefined,
          asked: question,
          // "I need boarding next week" is an answer, not a question: straight on to the next step.
          ...(wants && !a.intent ? { intent: wants, topic: undefined } : { topic: "typed" as const }),
        },
        lines: [...before.lines, { who: "you", text: question }, { who: "kuldeep", text: holdNumbers(reply) }],
      });
    } catch (e) {
      setProblem({
        question,
        text:
          e instanceof Error && e.message === "429"
            ? "That's a lot of questions at once. Give it a minute, or call us."
            : "I couldn't answer that just now. Try again, or call us.",
      });
    } finally {
      busy.current = false;
      setAsking(null);
    }
  };

  const onAsked = useEffectEvent((question: string) => {
    setOpen(true);
    void ask(question);
  });
  useEffect(() => {
    const onAsk = (e: Event) => onAsked((e as CustomEvent<string>).detail);
    window.addEventListener(ASK_KULDEEP, onAsk);
    return () => window.removeEventListener(ASK_KULDEEP, onAsk);
  }, []);

  const back = () => {
    const before = past.at(-1);
    if (!before || busy.current) return;
    setPast(past.slice(0, -1));
    setSaving("idle");
    setProblem(null);
    go(before);
  };

  const show = useCallback(
    ({ set, said }: Opening) => {
      setOpen(true);
      const { answers } = now.current;
      // Pressing the same button twice carries on where they were.
      const fresh = (Object.keys(set) as (keyof Answers)[]).some((k) => answers[k] !== set[k]);
      if (fresh) say(set.intent ? { topic: undefined, ...set } : set, said && speaking.current.word(said));
    },
    [say],
  );

  useEffect(() => {
    captureAttribution();
    const onOpen = (e: Event) => show((e as CustomEvent<Opening>).detail);
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target instanceof Element)) return;
      const link = e.target.closest<HTMLAnchorElement>('a[href$="#book"]');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      show(openings[link.dataset.ask ?? "visit"] ?? openings.menu);
    };
    window.addEventListener(OPEN_CHAT, onOpen);
    // Capture phase: ahead of next/link, which would otherwise change the address.
    document.addEventListener("click", onClick, true);
    // Arriving from another page's "Book a free visit".
    const arrived = window.setTimeout(() => {
      const kept = ready.current ? null : readKept();
      ready.current = true;
      if (kept) {
        saved.current = kept.saved;
        go(kept.talk);
        setPast(kept.past);
        setOpen(kept.open);
        void speak(kept.lang);
        void save(); // in case the refresh cut a save short
      }
      if (window.location.hash === "#book") show(openings.menu);
    }, 0);
    return () => {
      window.removeEventListener(OPEN_CHAT, onOpen);
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(arrived);
    };
  }, [show, go, save, speak]);

  useEffect(() => {
    const el = desk.current;
    if (!open || !el) return;
    // A real modal: the browser holds focus inside, closes on Escape and gives focus back after.
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none"; // no pull-to-refresh on phones
    // Phones: fill exactly what the keyboard leaves free.
    const vv = window.visualViewport;
    const fit = () => {
      el.style.setProperty("--desk-h", `${vv!.height}px`);
      el.style.setProperty("--desk-top", `${vv!.offsetTop}px`);
      toQuestion(log.current);
    };
    if (vv) {
      fit();
      vv.addEventListener("resize", fit);
      vv.addEventListener("scroll", fit);
    }
    return () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      document.documentElement.style.overflow = "";
      document.documentElement.style.overscrollBehavior = "";
      el.close();
    };
  }, [open]);

  const { answers, lines } = talk;
  const id = nextStep(answers);
  const step = stepFor(id, answers, voice);
  const t = voice.say;

  useEffect(() => {
    if (!open || leaving) return;
    toQuestion(log.current);
    // The button just pressed is gone, so keyboard and screen reader users move on to the new question.
    (log.current?.querySelector<HTMLElement>("[data-autofocus]") ?? question.current)?.focus({ preventScroll: true });
  }, [open, leaving, talk, saving, asking, problem]);

  // Just answered something: the answer is the main thing on screen, and what to do next stays small.
  const replied = id === "topicDone" && !asking;
  const start = id === "intent" && lines.length === 0;
  const hasCard = !!(answers.petName || answers.petType || answers.arrival || answers.visitDate);
  const portrait = photos[answers.petType === "cat" ? "indieCat" : (breedPhotos[answers.breed ?? ""] ?? (answers.petType && !answers.breed ? "goldenRetriever" : ""))];
  const booked = !!bookedFor && bookedFor === `${answers.visitDate} ${answers.visitHour}`;
  // Nothing is called done until it is saved.
  const held = isComplete(id) && saving !== "idle";
  // Closing asks first, unless they haven't started or everything is already with the team.
  const close = () => {
    if (start || (id === "done" && !held)) setOpen(false);
    else setLeaving(true);
  };
  const escape = () => (leaving ? setLeaving(false) : close());
  const onEscape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    escape();
  });
  // Browsers don't always let a dialog's own cancel event be stopped, so the key is caught first.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => onEscape(e);
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open]);

  const unfinished = !start && !(id === "done" && !held);
  useEffect(() => {
    if (!ready.current) return;
    try {
      if (unfinished) sessionStorage.setItem(KEPT, JSON.stringify({ day: istToday(), lang: voice.lang, open, talk, past, saved: saved.current } satisfies Kept));
      else sessionStorage.removeItem(KEPT);
    } catch {
      // Private windows can refuse storage. The warning below still stands.
    }
  }, [unfinished, open, talk, past, saving, voice]);

  // Refreshing or leaving halfway: the browser asks first, in its own words. No site can block it outright.
  useEffect(() => {
    if (!open || !unfinished) return;
    let calling = 0;
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href^="tel:"]')) calling = e.timeStamp;
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (calling && e.timeStamp - calling < 1000) return; // a phone call isn't leaving
      e.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [open, unfinished]);

  return (
    <dialog
      ref={desk}
      aria-label="Kuldeep, AI assistant"
      lang={voice.lang}
      dir={/^(ar|fa|he|ps|sd|ug|ur|yi)$/.test(voice.lang) ? "rtl" : "ltr"}
      onCancel={(e) => {
        e.preventDefault();
        escape();
      }}
      onClose={() => {
        setOpen(false);
        setLeaving(false);
      }}
      className="desk text-white"
    >
      {open && (
        <>
          <div className={cn("desk-lawn", !start && "max-md:hidden")}>
            <Image src={season.on ? lawnByNight : lawnByDay} alt="" fill sizes="(min-width: 768px) 46vw, 100vw" className="object-cover" />
          </div>
          {season.on && <LightString swags={6} className="hidden md:block" />}
          <div inert={leaving} className="relative flex h-full flex-col px-5 pt-4 md:px-[max(40px,calc((100vw-1240px)/2+40px))] md:pt-14">
            <div className="flex items-center justify-between gap-4">
              <p className="font-display text-[21px] leading-tight font-medium md:text-[24px]">
                Kuldeep <span className="inline-block font-sans text-[14px] font-normal text-white/80 md:text-[15px]">{t("AI assistant at Risho's")}</span>
              </p>
              <button type="button" onClick={close} className="btn btn-sun min-h-11 px-5">
                {t("Close")}
              </button>
            </div>

            {hasCard && (
              <div className="mt-3 md:hidden">
                <GuestStrip voice={voice} answers={answers} booked={booked} photo={portrait} />
              </div>
            )}

            <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_minmax(0,400px)] md:gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)] lg:gap-28">
              <div className="flex min-h-0 min-w-0 flex-col">
                <div ref={log} className="desk-log min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
                  <div className={cn("flex min-h-full flex-col justify-end py-7", start && "md:justify-center")}>
                    {lines.map((l, i) => (
                      <p key={i} dir="auto" className={cn(l.who === "you" ? "desk-you" : replied && i === lines.length - 1 ? "desk-say desk-reply" : "desk-line", (asking || i < lines.length - 2) && "desk-past")}>
                        <span className="sr-only">{l.who === "you" ? "You: " : "Kuldeep: "}</span>
                        {replied && l.who === "kuldeep" && i === lines.length - 1 ? <Typing line={l} /> : l.text}
                      </p>
                    ))}
                    {asking && (
                      <p dir="auto" className="desk-you">
                        <span className="sr-only">You: </span>
                        {asking}
                      </p>
                    )}
                    <div key={`${id}-${lines.length}-${held}-${!!asking}`} className="desk-turn">
                      <h2 ref={question} tabIndex={-1} className={replied ? "sr-only" : cn("desk-say outline-none", start && "desk-hello")} aria-live="polite">
                        {asking ? (
                          <>
                            <span className="sr-only">{t("Let me check.")}</span>
                            <span aria-hidden className="desk-dots">
                              <i />
                              <i />
                              <i />
                            </span>
                          </>
                        ) : !held ? step.ask : saving === "saving" ? t("One moment, writing that down.") : t("I couldn't save that just now.")}
                      </h2>
                      {saving === "failed" && held && (
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          <button type="button" className="desk-tap" onClick={() => void save()}>
                            {t("Try again")}
                          </button>
                          <a href={`tel:${business.phoneE164}`} className="desk-tap">
                            {t("Call {phone}")}
                          </a>
                        </div>
                      )}
                      {holding && !held && !asking && (
                        <span aria-hidden className="desk-dots mt-4">
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                      {!held && !asking && step.options && (
                        <div className={cn(holding && "invisible", replied ? "flex flex-wrap gap-2.5" : "mt-6 grid gap-2.5", !replied && (step.look === "photos" ? "desk-photos" : step.look === "days" ? "grid-cols-4" : "grid-cols-2"))}>
                          {step.options.map((o) => (
                            <button key={o.label + o.note} type="button" className={cn("desk-tap", replied && "desk-tap-small", o.photo && "desk-tap-photo", step.look === "days" && "desk-tap-day")} onClick={() => say(o.set, o.note ? `${o.label}, ${o.note}` : o.label)}>
                              {o.photo && <Image src={photos[o.photo]} alt="" sizes="220px" className="desk-photo" />}
                              <span>{o.label}</span>
                              {o.note && <span className="text-[13.5px] font-medium text-muted-ink">{o.note}</span>}
                            </button>
                          ))}
                        </div>
                      )}
                      {!held && !asking && step.field && (
                        <TypedAnswer voice={voice} field={step.field} alone={!step.options} onAnswer={say} onAsk={ask} startWith={problem?.question ?? ""} />
                      )}
                      {problem && (
                        <p role="alert" className="mt-3 text-[16px] font-medium text-sun">
                          {t(problem.text)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex min-h-11 items-center gap-6 border-t border-white/20 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] text-[15px] font-medium md:pb-7">
                  {past.length > 0 && !held && !asking && (
                    <button type="button" onClick={back} className="desk-foot">
                      <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
                      {t("Back")}
                    </button>
                  )}
                  {!held && !asking && answers.intent && !answers.topic && id !== "done" && (
                    <button type="button" onClick={() => say({ topic: "list" })} className="desk-foot">
                      {t("Ask a question")}
                    </button>
                  )}
                  {id === "phone" ? (
                    <a href="/privacy" target="_blank" className="desk-foot">
                      {t("Privacy")}
                    </a>
                  ) : (
                    <a href={`tel:${business.phoneE164}`} className="desk-foot ms-auto">
                      {t("Call us")}
                    </a>
                  )}
                </div>
              </div>

              <aside className="hidden self-center pb-10 md:block" aria-label="What Kuldeep knows so far">
                {hasCard && <GuestCard voice={voice} answers={answers} booked={booked} photo={portrait} />}
                {booked && (
                  <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="btn btn-sun mt-6">
                    {t("Get directions")}
                  </a>
                )}
              </aside>
            </div>
          </div>
          {leaving && (
            <div role="alertdialog" aria-labelledby="leave-title" aria-describedby="leave-text" className="desk-leave">
              <div className="desk-turn w-full max-w-[420px] rounded-[20px] bg-cream p-6 text-navy-deep md:p-8">
                <h2 id="leave-title" className="text-[27px] leading-tight font-medium">
                  {t("Go back to the website?")}
                </h2>
                <p id="leave-text" className="mt-2.5 text-[16.5px] leading-relaxed text-muted-ink">
                  {t("You haven't finished yet. Your answers will be here if you open Kuldeep again before leaving the page.")}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" autoFocus onClick={() => setLeaving(false)} className="btn btn-sun min-h-12 flex-1 px-5 whitespace-nowrap">
                    {t("Keep going")}
                  </button>
                  <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost min-h-12 flex-1 px-5 whitespace-nowrap text-navy-deep">
                    {t("Yes, go back")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}

/** What can't be a button: a name, a breed, a number, a later date, or a question of their own. */
function TypedAnswer({
  voice,
  field,
  alone,
  startWith,
  onAnswer,
  onAsk,
}: {
  voice: Voice;
  field: Field;
  alone: boolean;
  startWith: string;
  onAnswer: (set: Partial<Answers>, said: string) => void;
  onAsk: (question: string) => void;
}) {
  const question = field.key === "question";
  const [text, setText] = useState(startWith);
  const [error, setError] = useState<Phrase | null>(null);
  const t = voice.say;
  return (
    <form
      noValidate
      className={alone ? "mt-6" : "mt-5"}
      onSubmit={(e) => {
        e.preventDefault();
        const read = readField(field, text);
        if ("error" in read) return setError(read.error);
        if (question) return onAsk(read.value);
        const said = field.type === "date" ? voice.date(read.value) : field.type === "tel" ? read.value.replace(/^(\d{5})/, "$1 ") : read.value;
        onAnswer({ [field.key]: read.value }, said);
      }}
    >
      {field.type === "date" && (
        <label htmlFor="desk-field" className="mb-2 block text-[15px] text-white/80">
          {field.label}
        </label>
      )}
      <div className="desk-form">
        <input
          id="desk-field"
          type={field.type}
          value={text}
          min={field.type === "date" ? istToday() : undefined}
          maxLength={field.type === "date" ? undefined : question ? MAX_CHARS : 60}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          autoFocus={alone}
          data-autofocus={alone || undefined}
          aria-label={field.label}
          aria-invalid={!!error}
          aria-describedby={error ? "desk-error" : undefined}
          placeholder={field.label}
          autoComplete={field.type === "tel" ? "tel" : field.key === "parentName" ? "given-name" : "off"}
          autoCapitalize={question ? "sentences" : "words"}
          enterKeyHint={question ? "send" : "next"}
          className="desk-input"
        />
        <button type="submit" className="btn btn-sun min-h-11 px-6">
          {t(question ? "Ask" : "Next")}
        </button>
      </div>
      {question && (
        <p className="mt-2.5 text-[13.5px] text-white/65">
          {t("Typed questions are answered by AI, which can make mistakes.")}{" "}
          <a href="/privacy" target="_blank" className="underline underline-offset-2">
            {t("Privacy")}
          </a>
        </p>
      )}
      {error && (
        <p id="desk-error" role="alert" className="mt-3 text-[15.5px] font-medium text-sun">
          {t(error)}
        </p>
      )}
    </form>
  );
}
